export function createScene(three: typeof import("three"), canvas: HTMLCanvasElement, urls: Record<string, string>, onFocus: (i: number) => void):
  { focus(i: number): void; dispose(): void };
