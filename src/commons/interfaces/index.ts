export interface CircularObj {
  id: string;
  data: unknown[];
  timestamp: number;
  self?: unknown;
  parent?: unknown;
  children?: unknown[];
}
