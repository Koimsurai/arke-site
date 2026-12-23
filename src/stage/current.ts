import type { Stage } from './stage';

let current: Stage | null = null;

/** The bow of this window. There is none on the server. */
export const stageNow = (): Stage | null => current;

export function setStage(stage: Stage | null): void {
  current = stage;
}
