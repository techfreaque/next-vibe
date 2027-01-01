// Runs inside the existing app container with its own DATABASE_URL and network
// namespace. One bounded sample for all readers, including both nameservers.
const { writeFileSync } = require("node:fs");
const { readFile, readdir } = require("node:fs/promises");
const { createServer, get } = require("node:http");
const { Pool } = require("pg");

if (!URL.canParse(process.env.DATABASE_URL)) {
  // eslint-disable-next-line no-console -- standalone edge service, stdout/stderr is its log
  console.error("HA readiness requires a valid application database URL");
  process.exit(1);
}
const dbPath =
  new URL(process.env.DATABASE_URL).hostname === process.env.HA_PRIMARY_DB_HOST
    ? "remote"
    : "local";
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  application_name: "ha-app-readiness",
  max: 1,
  connectionTimeoutMillis: 700,
  query_timeout: 750,
  statement_timeout: 650,
});
pool.on("error", () => {
  // Idle-client errors resurface on the next sampled query; keep the process alive.
});
const diagPool = new Pool({
  connectionString: process.env.DATABASE_URL,
  application_name: "ha-app-readiness-diag",
  max: 1,
  connectionTimeoutMillis: 350,
  query_timeout: 400,
  statement_timeout: 350,
});
diagPool.on("error", () => {
  // Diagnostic pool errors are ignored; readiness admission never depends on it.
});
const sampleFreshnessMs = 2300;
let sampledAt = -Infinity;
let result;
let failureDetail;
let readinessSampleAt;
let reportObservedFailure;
let lastStatus;
let staleProbeResponses = 0;
async function readHostCpu() {
  try {
    const stat = await readFile("/proc/stat", "utf8");
    const aggregate = /^cpu[ \t]+([^\n]+)/m.exec(stat)?.[1];
    const ticks = aggregate?.trim().split(/\s+/).slice(0, 8).map(Number);
    if (
      ticks?.length === 8 &&
      ticks.every((n) => Number.isSafeInteger(n) && n >= 0)
    ) {
      return {
        total: ticks.reduce((total, n) => total + n, 0),
        steal: ticks[7],
      };
    }
  } catch {
    // The readiness check still works when procfs is unavailable.
  }
  return undefined;
}

function hostCpuStealPct(before, after) {
  if (!before || !after) {
    return undefined;
  }
  const total = after.total - before.total;
  const steal = after.steal - before.steal;
  return total > 0 && steal >= 0 && steal <= total
    ? Math.round((100 * steal) / total)
    : undefined;
}

function parsePsiTotals(content) {
  const some = /^some\b.*\btotal=(\d+)/m.exec(content)?.[1];
  const full = /^full\b.*\btotal=(\d+)/m.exec(content)?.[1];
  return {
    someUs: some ? Number(some) : undefined,
    fullUs: full ? Number(full) : undefined,
  };
}

function parseAllocStalls(content) {
  let total = 0;
  let found = false;
  for (const match of content.matchAll(/^allocstall_\w+\s+(\d+)/gm)) {
    total += Number(match[1]);
    found = true;
  }
  return found && Number.isSafeInteger(total) ? total : undefined;
}

async function readHostPressure() {
  try {
    const [io, mem, vmstat] = await Promise.all([
      readFile("/proc/pressure/io", "utf8").catch(() => ""),
      readFile("/proc/pressure/memory", "utf8").catch(() => ""),
      readFile("/proc/vmstat", "utf8").catch(() => ""),
    ]);
    const ioTotals = parsePsiTotals(io);
    const memTotals = parsePsiTotals(mem);
    const allocStalls = parseAllocStalls(vmstat);
    if (
      ioTotals.someUs === undefined &&
      memTotals.someUs === undefined &&
      allocStalls === undefined
    ) {
      return undefined;
    }
    return {
      ioSomeUs: ioTotals.someUs,
      ioFullUs: ioTotals.fullUs,
      memSomeUs: memTotals.someUs,
      memFullUs: memTotals.fullUs,
      allocStalls,
    };
  } catch {
    return undefined;
  }
}

function deltaMs(before, after) {
  return before !== undefined && after !== undefined && after >= before
    ? Math.round((after - before) / 1000)
    : undefined;
}

function hostPressureDelta(before, after) {
  if (!before || !after) {
    return undefined;
  }
  return {
    ioSomeMs: deltaMs(before.ioSomeUs, after.ioSomeUs),
    ioFullMs: deltaMs(before.ioFullUs, after.ioFullUs),
    memSomeMs: deltaMs(before.memSomeUs, after.memSomeUs),
    memFullMs: deltaMs(before.memFullUs, after.memFullUs),
    allocStalls:
      before.allocStalls !== undefined &&
      after.allocStalls !== undefined &&
      after.allocStalls >= before.allocStalls
        ? after.allocStalls - before.allocStalls
        : undefined,
  };
}

function sanitizeDiagToken(value) {
  if (typeof value !== "string") {
    return undefined;
  }
  const cleaned = value
    .trim()
    .replace(/[^A-Za-z0-9_.-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned.length > 0 && cleaned.length <= 48 ? cleaned : undefined;
}

async function readDatabaseDiagnostics() {
  let client;
  try {
    client = await diagPool.connect();
    const { rows } = await client.query(`
      SELECT
        count(*) FILTER (WHERE state = 'active' AND pid <> pg_backend_pid())::int AS active,
        count(*) FILTER (
          WHERE wait_event_type IN ('Lock', 'LWLock', 'IO', 'BufferPin', 'Timeout')
            AND pid <> pg_backend_pid()
        )::int AS waiting,
        coalesce(
          round(
            max(extract(epoch FROM now() - query_start) * 1000)
              FILTER (WHERE state = 'active' AND pid <> pg_backend_pid())
          )::int,
          0
        ) AS max_query_ms,
        (
          SELECT wait_event_type || '-' || wait_event
          FROM pg_stat_activity
          WHERE wait_event_type IN ('Lock', 'LWLock', 'IO', 'BufferPin', 'Timeout')
            AND pid <> pg_backend_pid()
          GROUP BY 1
          ORDER BY count(*) DESC
          LIMIT 1
        ) AS top_wait,
        (
          SELECT application_name
          FROM pg_stat_activity
          WHERE state = 'active'
            AND pid <> pg_backend_pid()
            AND application_name <> ''
          ORDER BY query_start ASC
          LIMIT 1
        ) AS oldest_app
      FROM pg_stat_activity
    `);
    client.release();
    const row = rows?.[0];
    if (!row) {
      return undefined;
    }
    return {
      active: Number.isSafeInteger(Number(row.active))
        ? Number(row.active)
        : undefined,
      waiting: Number.isSafeInteger(Number(row.waiting))
        ? Number(row.waiting)
        : undefined,
      maxQueryMs: Number.isSafeInteger(Number(row.max_query_ms))
        ? Number(row.max_query_ms)
        : undefined,
      topWait: sanitizeDiagToken(row.top_wait),
      oldestApp: sanitizeDiagToken(row.oldest_app),
    };
  } catch {
    client?.release(true);
    return undefined;
  }
}

// The process-wide counter includes workers, so retain the main thread
// separately when attributing a response-header deadline.
let rendererPid;
let proxyPid;
function statFields(stat) {
  return stat.slice(stat.lastIndexOf(")") + 2).split(" ");
}

function statCpuTicks(stat) {
  // Fields after "(comm) ": index 11 is utime, 12 is stime (clock ticks).
  const fields = statFields(stat);
  const ticks = Number(fields[11]) + Number(fields[12]);
  return Number.isSafeInteger(ticks) && ticks >= 0 ? ticks : undefined;
}

function statRunQueueNs(stat) {
  const [, runQueue, timeslices] = stat.trim().split(/\s+/);
  const nanoseconds = Number(runQueue);
  return Number.isSafeInteger(nanoseconds) &&
    nanoseconds >= 0 &&
    Number(timeslices) > 0
    ? nanoseconds
    : undefined;
}

function runQueueMilliseconds(before, after) {
  // An unchanged or absent counter can mean schedstats are disabled.
  return before !== undefined && after !== undefined && after > before
    ? Math.round((after - before) / 1e6)
    : undefined;
}

async function readRendererCpuTicks() {
  try {
    if (rendererPid === undefined) {
      for (const entry of await readdir("/proc")) {
        if (!/^[0-9]+$/.test(entry)) {
          continue;
        }
        const cmdline = await readFile(`/proc/${entry}/cmdline`, "utf8").catch(
          () => "",
        );
        if (cmdline.includes("next/dist/bin/next\0start")) {
          rendererPid = entry;
          // vibe start owns the HTTP proxy and starts Next as its child.
          // The readiness probe goes through both event loops.
          const stat = await readFile(`/proc/${entry}/stat`, "utf8");
          proxyPid = statFields(stat)[1];
          break;
        }
      }
    }
    if (rendererPid === undefined) {
      return undefined;
    }
    const root = `/proc/${rendererPid}`;
    const rendererThread = `${root}/task/${rendererPid}`;
    const proxyThread = /^[1-9]\d*$/.test(proxyPid ?? "")
      ? `/proc/${proxyPid}/task/${proxyPid}`
      : undefined;
    const [
      processStat,
      mainThreadStat,
      mainSchedstat,
      proxyThreadStat,
      proxySchedstat,
    ] = await Promise.all([
      readFile(`${root}/stat`, "utf8"),
      readFile(`${rendererThread}/stat`, "utf8").catch(() => ""),
      readFile(`${rendererThread}/schedstat`, "utf8").catch(() => ""),
      proxyThread
        ? readFile(`${proxyThread}/stat`, "utf8").catch(() => "")
        : "",
      proxyThread
        ? readFile(`${proxyThread}/schedstat`, "utf8").catch(() => "")
        : "",
    ]);
    return {
      rendererPid,
      proxyPid,
      process: statCpuTicks(processStat),
      mainThread: statCpuTicks(mainThreadStat),
      proxyMainThread: statCpuTicks(proxyThreadStat),
      mainThreadRunQueueNs: statRunQueueNs(mainSchedstat),
      proxyMainThreadRunQueueNs: statRunQueueNs(proxySchedstat),
    };
  } catch {
    rendererPid = undefined;
    proxyPid = undefined;
    return undefined;
  }
}

function rendererCpuPercent(before, after, durationMs) {
  // Linux USER_HZ is 100 on every supported kernel: 1 tick = 10 ms.
  return before !== undefined &&
    after !== undefined &&
    after >= before &&
    durationMs > 0
    ? Math.round(((after - before) * 1000) / durationMs)
    : undefined;
}

function localAppAnswers() {
  return new Promise((resolve) => {
    let boundary = "acquiring-socket";
    const req = get("http://127.0.0.1:3000/robots.txt", (res) => {
      res.resume();
      resolve({
        state: res.statusCode === 200 ? "ready" : "unavailable",
        reason: `http-${res.statusCode}`,
        boundary: "http-response",
      });
    });
    const connected = () => {
      boundary = "response-headers";
    };
    req.once("socket", (socket) => {
      if (socket.connecting) {
        boundary = "connect";
        socket.once("connect", connected);
        req.once("close", () => socket.removeListener("connect", connected));
      } else {
        connected();
      }
    });
    const timer = setTimeout(() => {
      resolve({ state: "unavailable", reason: "deadline", boundary });
      req.destroy();
    }, 850);
    req.once("close", () => {
      clearTimeout(timer);
      resolve({
        state: "unavailable",
        reason: "closed-before-response",
        boundary,
      });
    });
    req.once("error", (error) => {
      resolve({
        state: error.code === "ECONNREFUSED" ? "not-listening" : "unavailable",
        reason:
          error.code === "ECONNREFUSED" ? "connection-refused" : "socket-error",
        boundary,
      });
    });
  });
}
// A one-way large-packet failure can stall guest INSERTs while a short SQL
// request and a large reply still succeed. Exercise both directions.
const dbProbePayload = "x".repeat(16384);
async function databaseAnswers() {
  // Destroy a failed connection. A client-side query timeout by itself leaves
  // the socket and its outstanding command in the pool.
  let client;
  const started = performance.now();
  let connected;
  const describe = (reason) => {
    const ended = performance.now();
    return {
      reason,
      elapsedMs: Math.round(ended - started),
      connectMs: Math.round((connected ?? ended) - started),
      queryMs:
        connected === undefined ? undefined : Math.round(ended - connected),
    };
  };
  try {
    client = await pool.connect();
    connected = performance.now();
    const { rows } = await client.query(
      "select $1::text as payload where not pg_is_in_recovery() and current_setting('transaction_read_only') = 'off'",
      [dbProbePayload],
    );
    const reason = !rows.length
      ? "not-writable-primary"
      : rows[0].payload !== dbProbePayload
        ? "payload-mismatch"
        : "ready";
    client.release(reason !== "ready");
    return describe(reason);
  } catch (error) {
    client?.release(true);
    // Log only a failure class, never the connection URL or driver message.
    const code = /^[A-Z0-9_]{2,32}$/.test(error?.code ?? "")
      ? error.code
      : /timeout/i.test(error?.message ?? "")
        ? "timeout"
        : "failed";
    return describe(`${client ? "query" : "connect"}-${code}`);
  }
}
async function sample() {
  const sampleStartedAt = performance.now();
  // Only aggregate CPU is needed to classify a renderer miss. Process and
  // pressure counters may be delayed by the same contention we are probing.
  let rendererBefore;
  let pressureBefore;
  void (async () => {
    rendererBefore = await readRendererCpuTicks();
  })();
  void (async () => {
    pressureBefore = await readHostPressure();
  })();
  const baseline = readHostCpu();
  const dbProbeStartedAt = new Date().toISOString();
  const database = databaseAnswers();
  // Sample the VM again on a database miss even when the renderer answers.
  // The driver timer can fire late if the companion itself lost CPU time.
  const databaseDiagnostics = database.then(async (probe) => {
    if (probe.reason === "ready") {
      return {
        hostCpuStealPct: undefined,
        pressure: undefined,
        pgDiag: undefined,
      };
    }
    const before = await baseline;
    const pressureBaseline = pressureBefore;
    const [afterCpu, afterPressure, pgDiag] = await Promise.all([
      before ? readHostCpu() : Promise.resolve(undefined),
      pressureBaseline ? readHostPressure() : Promise.resolve(undefined),
      readDatabaseDiagnostics(),
    ]);
    return {
      hostCpuStealPct: hostCpuStealPct(before, afterCpu),
      pressure: hostPressureDelta(pressureBaseline, afterPressure),
      pgDiag,
    };
  });
  const rendererProbeStartedAt = new Date().toISOString();
  const probeStartedAt = performance.now();
  const app = await localAppAnswers();
  const probeMs = Math.round(performance.now() - probeStartedAt);
  const rendererBaseline = rendererBefore;
  const rendererDiagnostics =
    app.state === "unavailable" && rendererBaseline
      ? readRendererCpuTicks()
      : undefined;
  const rendererHostEvidence =
    app.state === "unavailable"
      ? baseline.then(async (before) =>
          before ? hostCpuStealPct(before, await readHostCpu()) : undefined,
        )
      : undefined;
  const dbProbe = await database;
  const db = dbProbe.reason === "ready";
  // Host counters distinguish renderer timeout classifications only when
  // the writer passed. A healthy sample and a definitive failure can publish
  // without waiting for kernel telemetry.
  const cpuStealPct = db ? await rendererHostEvidence : undefined;
  const cpuStealDuringProbe = probeMs >= 250 && cpuStealPct >= 30;
  // Reject fresh requests during a measured host-wide stall without changing
  // the admission behavior for an isolated renderer probe failure.
  result = !db
    ? "v1-db-unavailable"
    : app.state === "ready"
      ? "v1-ready"
      : app.state === "not-listening"
        ? "v1-renderer-not-listening"
        : cpuStealDuringProbe
          ? "v1-renderer-cpu-steal"
          : "v1-renderer-unavailable";
  failureDetail = !db ? `db-${dbProbe.reason}` : `renderer-${app.reason}`;
  if (result === "v1-renderer-cpu-steal") {
    failureDetail += `-cpu-steal-${cpuStealPct}pct-${probeMs}ms`;
  }
  const completedAt = performance.now();
  const previousSampleAgeMs = completedAt - sampledAt;
  const previousSampleExpired =
    Number.isFinite(previousSampleAgeMs) &&
    previousSampleAgeMs >= sampleFreshnessMs;
  sampledAt = completedAt;
  readinessSampleAt = rendererProbeStartedAt;
  const status = `db=${db} app=${app.state} readiness=${result} rendererProbe=${app.reason} dbPath=${dbPath} dbProbe=${dbProbe.reason}`;
  // A slow sample can expire the last answer even if both samples agree.
  const report = status !== lastStatus || previousSampleExpired;
  const expiredResponses = staleProbeResponses;
  lastStatus = status;
  staleProbeResponses = 0;
  setTimeout(() => {
    void sample();
  }, 700);
  const reportSample = async () => {
    // These counters explain a miss but do not determine admission.
    const reportedAt = new Date().toISOString();
    const [rendererAfter, dbEvidence, reportedHostCpuStealPct] =
      await Promise.all([
        rendererDiagnostics,
        databaseDiagnostics,
        rendererHostEvidence,
      ]);
    const sameRenderer =
      rendererBaseline?.rendererPid === rendererAfter?.rendererPid;
    const sameProxy = rendererBaseline?.proxyPid === rendererAfter?.proxyPid;
    const rendererCpuPct = rendererCpuPercent(
      sameRenderer ? rendererBaseline?.process : undefined,
      rendererAfter?.process,
      probeMs,
    );
    const rendererMainThreadCpuPct = rendererCpuPercent(
      sameRenderer ? rendererBaseline?.mainThread : undefined,
      rendererAfter?.mainThread,
      probeMs,
    );
    const proxyMainThreadCpuPct = rendererCpuPercent(
      sameProxy ? rendererBaseline?.proxyMainThread : undefined,
      rendererAfter?.proxyMainThread,
      probeMs,
    );
    const rendererRunQueueMs = runQueueMilliseconds(
      sameRenderer ? rendererBaseline?.mainThreadRunQueueNs : undefined,
      rendererAfter?.mainThreadRunQueueNs,
    );
    const proxyRunQueueMs = runQueueMilliseconds(
      sameProxy ? rendererBaseline?.proxyMainThreadRunQueueNs : undefined,
      rendererAfter?.proxyMainThreadRunQueueNs,
    );
    // eslint-disable-next-line no-console -- standalone edge service, stdout/stderr is its log
    console.log(
      reportedAt,
      status,
      `dbProbeMs=${dbProbe.elapsedMs}`,
      `rendererProbeMs=${probeMs}`,
      `hostCpuStealPct=${reportedHostCpuStealPct ?? "unmeasured"}`,
      ...(previousSampleExpired
        ? [
            `previousSampleAgeMs=${Math.round(previousSampleAgeMs)}`,
            `probeSampleMs=${Math.round(completedAt - sampleStartedAt)}`,
            `staleProbeResponses=${expiredResponses}`,
          ]
        : []),
      ...(!db || previousSampleExpired
        ? [`dbProbeStartedAt=${dbProbeStartedAt}`]
        : []),
      ...(!db
        ? [
            `dbProbeConnectMs=${dbProbe.connectMs}`,
            `dbProbeQueryMs=${dbProbe.queryMs ?? "unmeasured"}`,
            `dbProbeHostCpuStealPct=${dbEvidence.hostCpuStealPct ?? "unmeasured"}`,
            ...(dbEvidence.pressure?.ioSomeMs !== undefined
              ? [`dbProbeIoSomeMs=${dbEvidence.pressure.ioSomeMs}`]
              : []),
            ...(dbEvidence.pressure?.ioFullMs !== undefined
              ? [`dbProbeIoFullMs=${dbEvidence.pressure.ioFullMs}`]
              : []),
            ...(dbEvidence.pressure?.memSomeMs !== undefined
              ? [`dbProbeMemSomeMs=${dbEvidence.pressure.memSomeMs}`]
              : []),
            ...(dbEvidence.pressure?.memFullMs !== undefined
              ? [`dbProbeMemFullMs=${dbEvidence.pressure.memFullMs}`]
              : []),
            ...(dbEvidence.pressure?.allocStalls !== undefined
              ? [`dbProbeAllocStalls=${dbEvidence.pressure.allocStalls}`]
              : []),
            ...(dbEvidence.pgDiag?.active !== undefined
              ? [`dbProbePgActive=${dbEvidence.pgDiag.active}`]
              : []),
            ...(dbEvidence.pgDiag?.waiting !== undefined
              ? [`dbProbePgWaiting=${dbEvidence.pgDiag.waiting}`]
              : []),
            ...(dbEvidence.pgDiag?.maxQueryMs !== undefined
              ? [`dbProbePgMaxQueryMs=${dbEvidence.pgDiag.maxQueryMs}`]
              : []),
            ...(dbEvidence.pgDiag?.topWait
              ? [`dbProbePgTopWait=${dbEvidence.pgDiag.topWait}`]
              : []),
            ...(dbEvidence.pgDiag?.oldestApp
              ? [`dbProbePgOldestApp=${dbEvidence.pgDiag.oldestApp}`]
              : []),
          ]
        : []),
      ...(app.state === "unavailable" || previousSampleExpired
        ? [`rendererProbeStartedAt=${rendererProbeStartedAt}`]
        : []),
      ...(app.state === "unavailable"
        ? [
            `rendererProbeBoundary=${app.boundary}`,
            `rendererCpuPct=${rendererCpuPct ?? "unmeasured"}`,
            `rendererMainThreadCpuPct=${rendererMainThreadCpuPct ?? "unmeasured"}`,
            `proxyMainThreadCpuPct=${proxyMainThreadCpuPct ?? "unmeasured"}`,
            `rendererRunQueueMs=${rendererRunQueueMs ?? "unmeasured"}`,
            `proxyRunQueueMs=${proxyRunQueueMs ?? "unmeasured"}`,
          ]
        : []),
      ...(probeMs >= 250 && reportedHostCpuStealPct >= 30
        ? ["evidence=hypervisor-cpu-steal-during-renderer-probe"]
        : []),
      ...(db && app.state === "ready"
        ? []
        : [`readinessSampleAt=${rendererProbeStartedAt}`]),
    );
  };
  // Strict probes need diagnostics for the sample they actually consumed,
  // even when an earlier sample had the same readiness result.
  reportObservedFailure =
    !report && result !== "v1-ready" ? reportSample : undefined;
  if (report) {
    void reportSample();
  }
}
createServer((req, res) => {
  if (req.url !== "/_ha/ready" || !["GET", "HEAD"].includes(req.method)) {
    res.writeHead(404).end();
    return;
  }
  const fresh = performance.now() - sampledAt < sampleFreshnessMs;
  if (!fresh && Number.isFinite(sampledAt)) {
    staleProbeResponses += 1;
  }
  const readiness = fresh ? result : "v1-unknown";
  // No sample yet is a start, an old one a stuck sampler.
  const missing = Number.isFinite(sampledAt)
    ? "sample-stale"
    : "sample-pending";
  const ok = readiness === "v1-ready";
  res
    .writeHead(ok ? 200 : 503, {
      "Cache-Control": "no-store",
      "X-HA-DB-Path": dbPath,
      "X-HA-Readiness": readiness,
      "Content-Type": "text/plain",
      ...(ok
        ? {}
        : {
            "Retry-After": "1",
            "X-HA-Readiness-Detail": fresh ? failureDetail : missing,
            ...(fresh ? { "X-HA-Readiness-Sample-At": readinessSampleAt } : {}),
          }),
    })
    .end(ok ? "ready\n" : "unavailable\n");
  if (fresh && req.method === "GET" && reportObservedFailure) {
    const reportSample = reportObservedFailure;
    reportObservedFailure = undefined;
    void reportSample();
  }
}).listen(3099, "0.0.0.0", () => {
  writeFileSync("/tmp/unbottled-ha-readiness.pid", `${String(process.pid)}\n`, {
    mode: 0o600,
  });
});
void sample();
