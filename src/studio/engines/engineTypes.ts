export type ToolFieldType =
  | 'number'
  | 'text'
  | 'textarea'
  | 'date'
  | 'select'
  | 'color'
  | 'file'
  | 'files';

export interface ToolFieldOption {
  value: string;
  label: string;
}

export interface ToolField {
  key: string;
  label: string;
  type: ToolFieldType;
  defaultValue?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: string;
  accept?: string;
  options?: ToolFieldOption[];
  hint?: string;
}

export interface ToolMetric {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface UniversalToolResult {
  headline: string;
  badge?: string;
  badgeTone?: 'green' | 'amber' | 'red' | 'blue' | 'purple';
  metrics?: ToolMetric[];
  outputText?: string;
  downloadBlob?: Blob;
  downloadFilename?: string;
  previewDataUrl?: string;
  previewKind?: 'image' | 'audio' | 'video';
  colorSwatches?: string[];
  disclaimer?: string;
}

export type InteractiveWidgetKind =
  | 'spin-wheel'
  | 'bpm-tap'
  | 'guitar-tuner'
  | 'metronome'
  | 'piano'
  | 'tic-tac-toe'
  | 'memory-game'
  | 'rock-paper-scissors'
  | 'stopwatch'
  | 'countdown-timer'
  | 'pomodoro'
  | 'world-clock'
  | 'alarm-clock';

export interface ToolSpec {
  actionLabel: string;
  fields: ToolField[];
  widget?: InteractiveWidgetKind;
  disclaimer?: string;
  autoRunOnLoad?: boolean;
  run: (
    values: Record<string, string>,
    files: File[],
  ) => Promise<UniversalToolResult> | UniversalToolResult;
}
