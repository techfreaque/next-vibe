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
const sampleFreshnessMs = 2300;
let sampledAt = -Infinity;
let result;
let failureDetail;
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

// The process-wide counter includes workers, so retain the main thread
// separately when attributing a response-header deadline.
let rendererPid;
function statCpuTicks(stat) {
  // Fields after "(comm) ": index 11 is utime, 12 is stime (clock ticks).
  const fields = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
  const ticks = Number(fields[11]) + Number(fields[12]);
  return Number.isSafeInteger(ticks) && ticks >= 0 ? ticks : undefined;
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
          break;
        }
      }
    }
    if (rendererPid === undefined) {
      return undefined;
    }
    const root = `/proc/${rendererPid}`;
    const [processStat, mainThreadStat] = await Promise.all([
      readFile(`${root}/stat`, "utf8"),
      readFile(`${root}/task/${rendererPid}/stat`, "utf8").catch(() => ""),
    ]);
    return {
      process: statCpuTicks(processStat),
      mainThread: statCpuTicks(mainThreadStat),
    };
  } catch {
    rendererPid = undefined;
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
  const before = await readHostCpu();
  const dbProbeStartedAt = new Date().toISOString();
  // Sample the VM again on a database miss even when the renderer answers.
  // The driver timer can fire late if the companion itself lost CPU time.
  const database = databaseAnswers().then(async (probe) => ({
    ...probe,
    hostCpuStealPct:
      probe.reason === "ready" || !before
        ? undefined
        : hostCpuStealPct(before, await readHostCpu()),
  }));
  const rendererBefore = await readRendererCpuTicks();
  const rendererProbeStartedAt = new Date().toISOString();
  const probeStartedAt = performance.now();
  const app = await localAppAnswers();
  const probeMs = Math.round(performance.now() - probeStartedAt);
  const after =
    app.state === "unavailable" && before ? await readHostCpu() : undefined;
  const rendererAfter =
    app.state === "unavailable" && rendererBefore !== undefined
      ? await readRendererCpuTicks()
      : undefined;
  const rendererCpuPct = rendererCpuPercent(
    rendererBefore?.process,
    rendererAfter?.process,
    probeMs,
  );
  const rendererMainThreadCpuPct = rendererCpuPercent(
    rendererBefore?.mainThread,
    rendererAfter?.mainThread,
    probeMs,
  );
  const cpuStealPct = hostCpuStealPct(before, after);
  const dbProbe = await database;
  const db = dbProbe.reason === "ready";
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
  const status = `db=${db} app=${app.state} readiness=${result} rendererProbe=${app.reason} dbPath=${dbPath} dbProbe=${dbProbe.reason}`;
  // A slow sample can expire the last answer even if both samples agree.
  if (status !== lastStatus || previousSampleExpired) {
    // eslint-disable-next-line no-console -- standalone edge service, stdout/stderr is its log
    console.log(
      new Date().toISOString(),
      status,
      `dbProbeMs=${dbProbe.elapsedMs}`,
      `rendererProbeMs=${probeMs}`,
      `hostCpuStealPct=${cpuStealPct ?? "unmeasured"}`,
      ...(previousSampleExpired
        ? [
            `previousSampleAgeMs=${Math.round(previousSampleAgeMs)}`,
            `probeSampleMs=${Math.round(completedAt - sampleStartedAt)}`,
            `staleProbeResponses=${staleProbeResponses}`,
          ]
        : []),
      ...(!db || previousSampleExpired
        ? [`dbProbeStartedAt=${dbProbeStartedAt}`]
        : []),
      ...(!db
        ? [
            `dbProbeConnectMs=${dbProbe.connectMs}`,
            `dbProbeQueryMs=${dbProbe.queryMs ?? "unmeasured"}`,
            `dbProbeHostCpuStealPct=${dbProbe.hostCpuStealPct ?? "unmeasured"}`,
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
          ]
        : []),
      ...(cpuStealDuringProbe
        ? ["evidence=hypervisor-cpu-steal-during-renderer-probe"]
        : []),
    );
  }
  lastStatus = status;
  staleProbeResponses = 0;
  setTimeout(() => {
    void sample();
  }, 700);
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
            "X-HA-Readiness-Detail": fresh ? failureDetail : "sample-stale",
          }),
    })
    .end(ok ? "ready\n" : "unavailable\n");
}).listen(3099, "0.0.0.0", () => {
  writeFileSync("/tmp/unbottled-ha-readiness.pid", `${String(process.pid)}\n`, {
    mode: 0o600,
  });
});
void sample();
