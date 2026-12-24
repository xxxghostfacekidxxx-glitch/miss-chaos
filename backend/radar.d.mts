export type MoonRadarResult = {
  kind: "moon";
  phase: string;
  icon: string;
  illumination: number;
  as_of: string;
  next_phase: string;
  next_at: string;
  prompt: string;
  url: string;
};

export type ShadowRadarResult = {
  kind: "shadow";
  id: string;
  name: string;
  cue: string;
  question: string;
  url: string;
  journal_url: string;
};

export function moonBrief(now?: Date): MoonRadarResult;
export function shadowBrief(topic?: string, now?: Date): ShadowRadarResult;
