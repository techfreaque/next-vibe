// bun ha/edge-lb/test-readiness.cjs. All sockets use loopback and ephemeral ports.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const vm = require("node:vm");

async function until(check) {
  const end = Date.now() + 5000;
  while (Date.now() < end) {
    if (await check()) {
      return;
    }
    await Bun.sleep(30);
  }
  assert.fail("readiness did not transition within five seconds");
}

async function run() {
  let rendererReady = false;
  let writable = true;
  let dropLargeRequests = false;
  let holdQuery = false;
  let releaseQuery;
  let reportedTimeOffset = 0;
  let cpuSteal = false;
  let totalTicks = 1000;
  let stealTicks = 0;
  let ioSomeUs = 10000;
  let ioFullUs = 2000;
  let memSomeUs = 5000;
  let memFullUs = 1000;
  let allocStalls = 4;
  let rendererTicks = 0;
  let rendererMainThreadTicks = 0;
  let proxyMainThreadTicks = 0;
  let rendererRunQueueNs = 0;
  let proxyRunQueueNs = 0;
  let releaseInitialHostStat;
  let releaseInitialRendererScan;
  let releaseInitialPressureRead;
  let scanStarted = false;
  let delayMissDiagnostics = false;
  let holdNextRendererStat = false;
  let releaseMissDiagnostics;
  let delayDbDiagnostics = false;
  let releaseDbDiagnostics;
  const diagnostics = [];
  const renderer = http.createServer((...[, res]) => {
    if (rendererReady) {
      res.end("robots");
    } else if (delayMissDiagnostics) {
      delayMissDiagnostics = false;
      holdNextRendererStat = true;
    }
    // A cold renderer accepts a connection and misses the 850 ms deadline.
  });
  await new Promise((resolve) => {
    renderer.listen(0, "127.0.0.1", resolve);
  });
  const rendererPort = renderer.address().port;
  await new Promise((resolve) => {
    renderer.close(resolve);
  });
  let companion;
  const get = http.get;
  const modules = {
    "node:fs": {
      writeFileSync() {
        // The readiness file is not asserted here.
      },
    },
    "node:fs/promises": {
      async readdir(path) {
        assert.equal(path, "/proc");
        scanStarted = true;
        if (!releaseInitialRendererScan) {
          await new Promise((resolve) => {
            releaseInitialRendererScan = resolve;
          });
        }
        return ["self", "1", "55"];
      },
      async readFile(path) {
        if (path === "/proc/1/cmdline") {
          return "bun\0src/vibe/platforms/cli/vibe-runtime.ts\0start\0";
        }
        if (path === "/proc/55/cmdline") {
          return "bun\0--bun\0/app/node_modules/next/dist/bin/next\0start\0--port\x003100\x00";
        }
        if (path === "/proc/55/stat") {
          if (holdNextRendererStat) {
            holdNextRendererStat = false;
            await new Promise((resolve) => {
              releaseMissDiagnostics = resolve;
            });
          }
          rendererTicks += 150;
          return `55 (bun next) R 1 55 55 0 -1 4194560 0 0 0 0 ${rendererTicks} 0 0 0 20 0 30 0\n`;
        }
        if (path === "/proc/55/task/55/stat") {
          rendererMainThreadTicks += 9;
          return `55 (bun next) R 1 55 55 0 -1 4194560 0 0 0 0 ${rendererMainThreadTicks} 0 0 0 20 0 30 0\n`;
        }
        if (path === "/proc/1/task/1/stat") {
          proxyMainThreadTicks += 4;
          return `1 (bun proxy) R 0 1 1 0 -1 4194560 0 0 0 0 ${proxyMainThreadTicks} 0 0 0 20 0 30 0\n`;
        }
        if (path === "/proc/55/task/55/schedstat") {
          rendererRunQueueNs += cpuSteal ? 300_000_000 : 0;
          return `100000000 ${rendererRunQueueNs} 20\n`;
        }
        if (path === "/proc/1/task/1/schedstat") {
          proxyRunQueueNs += cpuSteal ? 40_000_000 : 0;
          return `100000000 ${proxyRunQueueNs} 20\n`;
        }
        if (path === "/proc/pressure/io") {
          ioSomeUs += dropLargeRequests ? 420000 : 0;
          ioFullUs += dropLargeRequests ? 180000 : 0;
          return `some avg10=0.00 avg60=0.00 avg300=0.00 total=${ioSomeUs}\nfull avg10=0.00 avg60=0.00 avg300=0.00 total=${ioFullUs}\n`;
        }
        if (path === "/proc/pressure/memory") {
          memSomeUs += dropLargeRequests ? 95000 : 0;
          memFullUs += dropLargeRequests ? 45000 : 0;
          return `some avg10=0.00 avg60=0.00 avg300=0.00 total=${memSomeUs}\nfull avg10=0.00 avg60=0.00 avg300=0.00 total=${memFullUs}\n`;
        }
        if (path === "/proc/vmstat") {
          if (!releaseInitialPressureRead) {
            await new Promise((resolve) => {
              releaseInitialPressureRead = resolve;
            });
          }
          allocStalls += dropLargeRequests ? 17 : 0;
          return `allocstall_normal ${allocStalls}\nallocstall_movable 0\n`;
        }
        assert.equal(path, "/proc/stat");
        if (!releaseInitialHostStat) {
          await new Promise((resolve) => {
            releaseInitialHostStat = resolve;
          });
        }
        totalTicks += 100;
        stealTicks += cpuSteal ? 63 : 0;
        return `cpu  ${totalTicks - stealTicks} 0 0 0 0 0 0 ${stealTicks} 0 0\n`;
      },
    },
    "node:http": {
      get: (...[, cb]) =>
        get(`http://127.0.0.1:${rendererPort}/robots.txt`, cb),
      createServer(handler) {
        companion = http.createServer(handler);
        return { listen: () => companion.listen(0, "127.0.0.1") };
      },
    },
    pg: {
      Pool: class {
        on() {
          // Pool error events are not exercised by this fixture.
        }
        async connect() {
          return {
            query: async (sql, params) => {
              if (sql.includes("pg_stat_activity")) {
                if (delayDbDiagnostics) {
                  delayDbDiagnostics = false;
                  await new Promise((resolve) => {
                    releaseDbDiagnostics = resolve;
                  });
                }
                return {
                  rows: [
                    {
                      active: 6,
                      waiting: 3,
                      max_query_ms: 4740,
                      top_wait: "LWLock-BufferMapping",
                      oldest_app: "vibe-app",
                    },
                  ],
                };
              }
              if (holdQuery) {
                await new Promise((resolve) => {
                  releaseQuery = resolve;
                });
              }
              if (dropLargeRequests && params?.[0]?.length >= 1400) {
                return Promise.reject(
                  Object.assign(new Error("outgoing full-size packets lost"), {
                    code: "ECONNRESET",
                  }),
                );
              }
              const payload = sql.includes("$1::text")
                ? params[0]
                : "x".repeat(16384);
              return { rows: writable ? [{ payload }] : [] };
            },
            release() {
              // Nothing to release in the fixture client.
            },
          };
        }
      },
    },
  };
  vm.runInNewContext(
    fs.readFileSync(require.resolve("./readiness.cjs"), "utf8"),
    {
      require: (name) => modules[name],
      URL,
      performance: { now: () => performance.now() + reportedTimeOffset },
      console: {
        log: (...fields) => diagnostics.push(fields.join(" ")),
        // eslint-disable-next-line no-console -- forwards the script under test to real stderr
        error: console.error,
      },
      setTimeout,
      clearTimeout,
      process: { env: { DATABASE_URL: "postgres://fixture.invalid/db" } },
    },
  );
  await Promise.resolve();
  assert.ok(releaseInitialHostStat);
  assert.equal(
    scanStarted,
    true,
    "renderer baseline starts during host baseline",
  );
  const url = `http://127.0.0.1:${companion.address().port}/_ha/ready`;
  const read = (method = "GET") => {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API: the HA readiness companion, not a vibe endpoint
    return fetch(url, { method });
  };
  const state = async (status, reason, detail) => {
    const r = await read();
    return (
      r.status === status &&
      r.headers.get("x-ha-readiness") === reason &&
      (detail === undefined ||
        (detail instanceof RegExp
          ? detail.test(r.headers.get("x-ha-readiness-detail") ?? "")
          : r.headers.get("x-ha-readiness-detail") === detail))
    );
  };
  assert.ok(await state(503, "v1-unknown", "sample-pending"));
  await until(() => state(503, "v1-renderer-not-listening"));
  // The host, process and pressure reads all remain pending while the
  // connection refusal reaches the readiness consumer.
  releaseInitialHostStat();
  releaseInitialRendererScan();
  releaseInitialPressureRead();
  await new Promise((resolve) => {
    renderer.listen(rendererPort, "127.0.0.1", resolve);
  });
  await until(() => state(503, "v1-renderer-unavailable"));
  cpuSteal = true;
  await until(() =>
    state(
      503,
      "v1-renderer-cpu-steal",
      /^renderer-deadline-cpu-steal-63pct-[0-9]+ms$/,
    ),
  );
  assert.ok(
    diagnostics.some(
      (line) =>
        line.includes("rendererProbe=deadline") &&
        line.includes("hostCpuStealPct=63") &&
        line.includes("rendererRunQueueMs=300") &&
        line.includes("proxyRunQueueMs=40") &&
        line.includes("evidence=hypervisor-cpu-steal-during-renderer-probe"),
    ),
  );
  const firstFailure = await read();
  const firstSample = firstFailure.headers.get("x-ha-readiness-sample-at");
  assert.match(firstSample ?? "", /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/);
  let nextSample;
  await until(async () => {
    const response = await read();
    const sampleAt = response.headers.get("x-ha-readiness-sample-at");
    if (response.status !== 503 || !sampleAt || sampleAt === firstSample) {
      return false;
    }
    nextSample = sampleAt;
    return true;
  });
  await until(() =>
    diagnostics.some((line) =>
      line.includes(`readinessSampleAt=${nextSample}`),
    ),
  );
  const repeatedRead = await read();
  assert.equal(
    repeatedRead.headers.get("x-ha-readiness-sample-at"),
    nextSample,
  );
  assert.equal(
    diagnostics.filter((line) =>
      line.includes(`readinessSampleAt=${nextSample}`),
    ).length,
    1,
  );
  // A renderer miss independently reports process and main-thread CPU.
  assert.ok(
    diagnostics.some(
      (line) =>
        line.includes("rendererProbe=deadline") &&
        line.includes("rendererProbeBoundary=response-headers") &&
        line.includes("rendererRunQueueMs=unmeasured") &&
        line.includes("proxyRunQueueMs=unmeasured") &&
        /rendererProbeStartedAt=\S+/.test(line) &&
        /rendererCpuPct=[1-9][0-9]{2,}\b/.test(line) &&
        /rendererMainThreadCpuPct=[1-9][0-9]?\b/.test(line) &&
        /proxyMainThreadCpuPct=[1-9][0-9]?\b/.test(line),
    ),
    diagnostics.join("\n"),
  );
  rendererReady = true;
  await until(() => state(200, "v1-ready", null));
  cpuSteal = false;
  const diagnosticsBeforeMiss = diagnostics.length;
  delayMissDiagnostics = true;
  rendererReady = false;
  await until(() => releaseMissDiagnostics !== undefined);
  await until(() => state(503, "v1-renderer-unavailable", "renderer-deadline"));
  rendererReady = true;
  await until(() => state(200, "v1-ready", null));
  releaseMissDiagnostics();
  await until(() =>
    diagnostics
      .slice(diagnosticsBeforeMiss)
      .some(
        (line) =>
          line.includes("readiness=v1-renderer-unavailable") &&
          line.includes("rendererProbe=deadline") &&
          /rendererMainThreadCpuPct=\d+/.test(line),
      ),
  );
  cpuSteal = true;
  delayDbDiagnostics = true;
  dropLargeRequests = true;
  await until(() => releaseDbDiagnostics !== undefined);
  await until(() => state(503, "v1-db-unavailable", "db-query-ECONNRESET"));
  dropLargeRequests = false;
  await until(() => state(200, "v1-ready"));
  releaseDbDiagnostics();
  await until(() =>
    diagnostics.some(
      (line) =>
        line.includes("dbProbe=query-ECONNRESET") &&
        line.includes("rendererProbe=http-200") &&
        line.includes("dbProbeHostCpuStealPct=63") &&
        line.includes("dbProbeIoSomeMs=420") &&
        line.includes("dbProbeIoFullMs=180") &&
        line.includes("dbProbeMemSomeMs=95") &&
        line.includes("dbProbeMemFullMs=45") &&
        line.includes("dbProbeAllocStalls=17") &&
        line.includes("dbProbePgActive=6") &&
        line.includes("dbProbePgWaiting=3") &&
        line.includes("dbProbePgMaxQueryMs=4740") &&
        line.includes("dbProbePgTopWait=LWLock-BufferMapping") &&
        line.includes("dbProbePgOldestApp=vibe-app") &&
        /dbProbeConnectMs=\d+/.test(line) &&
        /dbProbeQueryMs=\d+/.test(line) &&
        /dbProbeStartedAt=\S+/.test(line),
    ),
  );
  cpuSteal = false;
  const diagnosticsBeforeGap = diagnostics.length;
  holdQuery = true;
  await until(() => releaseQuery !== undefined);
  reportedTimeOffset += 2400;
  const stale = await read("HEAD");
  assert.equal(stale.status, 503);
  assert.equal(stale.headers.get("x-ha-readiness"), "v1-unknown");
  assert.equal(stale.headers.get("x-ha-readiness-detail"), "sample-stale");
  assert.equal(stale.headers.get("x-ha-readiness-sample-at"), null);
  holdQuery = false;
  releaseQuery();
  await until(() => state(200, "v1-ready"));
  assert.ok(
    diagnostics
      .slice(diagnosticsBeforeGap)
      .some(
        (line) =>
          line.includes("readiness=v1-ready") &&
          /previousSampleAgeMs=\d+/.test(line) &&
          /probeSampleMs=\d+/.test(line) &&
          line.includes("staleProbeResponses=1 ") &&
          /dbProbeStartedAt=\S+/.test(line) &&
          /rendererProbeStartedAt=\S+/.test(line),
      ),
    diagnostics.join("\n"),
  );
  writable = false;
  await until(() => state(503, "v1-db-unavailable", "db-not-writable-primary"));
  assert.ok(
    diagnostics.some((line) => line.includes("dbProbe=not-writable-primary")),
  );

  // Exercise the actual Bun application poller with the same response contract.
  let probeMode = "companion";
  const fixture = http.createServer((...[, res]) => {
    if (probeMode === "missing") {
      res.writeHead(404).end();
    }
    if (probeMode === "legacy") {
      res.writeHead(503).end("unavailable");
    }
    // The timeout case deliberately sends no headers.
  });
  await new Promise((resolve) => {
    fixture.listen(0, "127.0.0.1", resolve);
  });
  http.get = (...[, options, cb]) =>
    get(
      probeMode === "companion"
        ? url
        : `http://127.0.0.1:${fixture.address().port}/_ha/ready`,
      options,
      cb,
    );
  const { admissionUnavailable, databaseAdmission } =
    await import("../../src/vibe/realtime/server/database-admission.ts");
  const unavailable = await databaseAdmission();
  assert.equal(unavailable.signal.aborted, true);
  assert.equal(unavailable.probe.state, "v1-db-unavailable");
  assert.equal(unavailable.probe.detail, "db-not-writable-primary");
  assert.match(
    unavailable.probe.sampleAt ?? "",
    /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/,
  );
  const strict = admissionUnavailable("fixture-request", unavailable.probe);
  assert.equal(
    strict.headers.get("x-ha-readiness-sample-at"),
    unavailable.probe.sampleAt,
  );
  for (const mode of ["missing", "legacy", "timeout"]) {
    probeMode = mode;
    await until(
      async () =>
        !(await databaseAdmission()).signal.aborted &&
        (await databaseAdmission(true)).signal.aborted,
    );
    probeMode = "companion";
    await until(async () => (await databaseAdmission()).signal.aborted);
  }
  writable = true;
  await until(async () => !(await databaseAdmission(true)).signal.aborted);
  // eslint-disable-next-line no-console -- standalone test script output
  console.log(
    "PASS renderer timeout with and without CPU steal, warm recovery, expired sample and recovery, DB rejection, missing/legacy/timed-out companion, strict readiness and recovery",
  );
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    // eslint-disable-next-line no-console -- standalone test script output
    console.error(error);
    process.exit(1);
  });
