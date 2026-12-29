import type { PlatformFunnel } from "./platform-funnel";

export type PipelineAmounts = { currency: string; amount: number }[];

export interface PipelineStageRow {
  stageId: string;
  stageName: string;
  currency: string | null;
  count: number;
  expectedRevenue: number;
  weightedRevenue: number;
}

export interface PipelineOwnerRow {
  ownerUserId: string | null;
  ownerName: string | null;
  openCount: number;
  openRevenue: PipelineAmounts;
  openWeighted: PipelineAmounts;
  wonCount: number;
  lostCount: number;
  winRate: number | null;
  wonRevenue: PipelineAmounts;
}

export interface CrmPipelineReport {
  openCount: number;
  openRevenue: PipelineAmounts;
  openWeighted: PipelineAmounts;
  wonCount: number;
  lostCount: number;
  winRate: number | null;
  avgDaysToWin: number | null;
  wonRevenue: PipelineAmounts;
  platform: PlatformFunnel | null;
  byStage: PipelineStageRow[];
  byOwner: PipelineOwnerRow[];
}
