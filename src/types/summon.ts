/** Summon session lifecycle — pure domain, no UI. */
export type SummonStatus = 'idle' | 'requesting' | 'summoning' | 'approaching' | 'arrived';

export type SummonPosition = { x: number; y: number };
