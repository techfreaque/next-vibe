import { expect, it } from "bun:test";
import { eq } from "drizzle-orm";

import { db } from "../../database";
import { pipelineDatapoints, pipelineGraphs } from "../db";
import { GraphOwnerType } from "../enum";
import { readDatapoints, writeDatapoints } from "./datapoints";

it("keeps one complete point per bucket across overlapping graph writes", async () => {
  const graphId = crypto.randomUUID();
  const nodeId = `test.datapoints.${graphId}`;
  const from = new Date("2026-01-01T00:00:00Z");
  const to = new Date(from.getTime() + 519_000);

  try {
    await db.insert(pipelineGraphs).values({
      id: graphId,
      slug: nodeId,
      name: nodeId,
      ownerType: GraphOwnerType.SYSTEM,
      config: { trigger: { type: "manual" }, nodes: {}, edges: [] },
    });

    const writes = await Promise.allSettled(
      Array.from({ length: 8 }, (_, writer) => {
        const points = Array.from({ length: 520 }, (_, bucket) => ({
          timestamp: new Date(from.getTime() + bucket * 1000),
          value: writer,
          meta: { writer },
        }));
        return writeDatapoints(
          nodeId,
          graphId,
          writer % 2 === 0 ? points : points.reverse(),
        );
      }),
    );
    expect(writes.filter((write) => write.status === "rejected")).toEqual([]);

    const points = await readDatapoints(nodeId, graphId, { from, to });
    expect(points).toHaveLength(520);
    for (const [bucket, point] of points.entries()) {
      expect(point.timestamp.getTime()).toBe(from.getTime() + bucket * 1000);
      expect(point.meta).toEqual({ writer: point.value });
    }
  } finally {
    await db.delete(pipelineGraphs).where(eq(pipelineGraphs.id, graphId));
  }
});

it("upserts shared buckets and keeps the last eligible point in a batch", async () => {
  const nodeId = `test.datapoints.${crypto.randomUUID()}`;
  const timestamp = new Date("2026-01-01T00:00:00Z");
  const range = { from: timestamp, to: timestamp };

  try {
    const writes = await Promise.allSettled([
      writeDatapoints(nodeId, null, [{ timestamp, value: 1 }]),
      writeDatapoints(nodeId, null, [{ timestamp, value: 2 }]),
    ]);
    expect(writes.filter((write) => write.status === "rejected")).toEqual([]);

    await writeDatapoints(
      nodeId,
      null,
      [
        { timestamp, value: 3, meta: { replaced: true } },
        { timestamp, value: 4, meta: { replaced: false } },
        { timestamp, value: 0 },
      ],
      { skipZero: true },
    );
    expect(await readDatapoints(nodeId, null, range)).toEqual([
      { timestamp, value: 4, meta: { replaced: false } },
    ]);

    await writeDatapoints(nodeId, null, [{ timestamp, value: 0 }]);
    expect(await readDatapoints(nodeId, null, range)).toEqual([
      { timestamp, value: 0, meta: undefined },
    ]);
  } finally {
    await db
      .delete(pipelineDatapoints)
      .where(eq(pipelineDatapoints.nodeId, nodeId));
  }
});
