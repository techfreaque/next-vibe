/**
 * Phase tracker: the in-process ring of active and finished phases the
 * event-loop lag probe reads. Kept free of database and logger imports so
 * worker threads (mail parsing) can mark phases without loading the app.
 *
 * Stored on globalThis: dev HMR re-evaluates modules.
 */

export interface FinishedTaskEntry {
  label: string;
  startedAt: number;
  endedAt: number;
}

interface PhaseEntry {
  label: string;
  startedAt: number;
}

/**
 * How many finished runs to remember. The event-loop lag probe samples on the
 * first tick AFTER a stall, so a run that caused the stall and then finished
 * (or whose bookkeeping blocked right after it unregistered) was invisible:
 * prod lag rows 2026-11-15 named no task although a cron run had ended a few
 * ms before the stall began.
 */
const FINISHED_RING_SIZE = 60;

declare global {
  var __vibeFinishedTasks: FinishedTaskEntry[] | undefined;
  var __vibeActivePhases: Map<number, PhaseEntry> | undefined;
  var __vibePhaseSeq: number | undefined;
}

export function finishedRuns(): FinishedTaskEntry[] {
  globalThis.__vibeFinishedTasks ??= [];
  return globalThis.__vibeFinishedTasks;
}

export function activePhases(): Map<number, PhaseEntry> {
  globalThis.__vibeActivePhases ??= new Map();
  return globalThis.__vibeActivePhases;
}

export function pushFinished(entry: FinishedTaskEntry): void {
  const ring = finishedRuns();
  ring.push(entry);
  if (ring.length > FINISHED_RING_SIZE) {
    ring.splice(0, ring.length - FINISHED_RING_SIZE);
  }
}

/** Mark a stretch of work so lag rows can name it. Returns the end function. */
export function beginPhase(label: string, minRecordedMs = 0): () => void {
  globalThis.__vibePhaseSeq = (globalThis.__vibePhaseSeq ?? 0) + 1;
  const id = globalThis.__vibePhaseSeq;
  const startedAt = Date.now();
  activePhases().set(id, { label, startedAt });
  return (): void => {
    const endedAt = Date.now();
    if (activePhases().delete(id) && endedAt - startedAt >= minRecordedMs) {
      pushFinished({ label, startedAt, endedAt });
    }
  };
}
