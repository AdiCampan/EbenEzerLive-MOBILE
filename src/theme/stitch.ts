// Puntada de cruz: motivos propios (rombo, cruz, zigzag) y funciones puras del medidor.
export type MotifName = "rombo" | "cruz" | "zig";

export const MOTIFS: Record<MotifName, string[]> = {
  rombo: [
    "....#....",
    "...###...",
    "..##.##..",
    ".##...##.",
    "##..#..##",
    ".##...##.",
    "..##.##..",
    "...###...",
    "....#....",
  ],
  cruz: [
    ".......",
    ".......",
    "...#...",
    "...#...",
    "#######",
    "...#...",
    "...#...",
    ".......",
    ".......",
  ],
  zig: [
    ".......",
    "#.....#",
    ".#...#.",
    ".#...#.",
    "..#.#..",
    "...#...",
    "..#.#..",
    ".#...#.",
    "#.....#",
  ],
};

export const MOTIF_ROWS = 9;

export interface Cell {
  x: number;
  y: number;
}

export function motifCells(rows: string[]): Cell[] {
  const cells: Cell[] = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      if (row[x] === "#") cells.push({ x, y });
    }
  });
  return cells;
}

// Trazo SVG de una cruz por celda (dos diagonales).
export function stitchPath(cells: Cell[], size: number, ox = 0, oy = 0): string {
  const inset = size * 0.2;
  const f = (n: number) => Math.round(n * 10) / 10;
  return cells
    .map(({ x, y }) => {
      const X = ox + x * size;
      const Y = oy + y * size;
      return (
        `M${f(X + inset)} ${f(Y + inset)}L${f(X + size - inset)} ${f(Y + size - inset)}` +
        `M${f(X + size - inset)} ${f(Y + inset)}L${f(X + inset)} ${f(Y + size - inset)}`
      );
    })
    .join("");
}

// Cuántas filas de puntadas se cosen para un nivel 0..1.
export function litRows(level: number, rows: number): number {
  if (!(level > 0.03)) return 0;
  return Math.max(1, Math.min(rows, Math.round(level * rows)));
}

// Alturas fijas (sin movimiento) para "reducir movimiento" y para el modo ambiente.
export function staticLevels(columns: number): number[] {
  return Array.from({ length: columns }, (_, c) =>
    Math.min(1, 0.35 + 0.3 * Math.abs(Math.sin((c + 1) * 1.7)))
  );
}

// Historial de niveles: cada columna es un instante; el más reciente entra por la derecha.
export function pushLevel(history: number[], level: number, columns: number): number[] {
  const clamped = Number.isFinite(level) ? Math.max(0, Math.min(1, level)) : 0;
  const next = history.length >= columns ? history.slice(history.length - columns + 1) : history.slice();
  while (next.length < columns - 1) next.unshift(0);
  next.push(clamped);
  return next;
}

// Nivel 0..1 desde un informe getStats (inbound-rtp de audio). null si no hay dato:
// así el medidor sabe que no puede mostrar el nivel real.
export function readInboundAudioLevel(report: unknown): number | null {
  if (!report) return null;
  const entries: unknown[] = [];
  const maybeMap = report as { forEach?: (cb: (v: unknown) => void) => void };
  if (typeof maybeMap.forEach === "function") {
    maybeMap.forEach((v) => entries.push(v));
  } else if (Array.isArray(report)) {
    entries.push(...report);
  }
  for (const entry of entries) {
    const s = entry as { type?: string; kind?: string; mediaType?: string; audioLevel?: unknown };
    const isAudio = s.kind === "audio" || s.mediaType === "audio";
    if (s.type === "inbound-rtp" && isAudio && typeof s.audioLevel === "number") {
      // audioLevel va de 0 a 1 en lineal; la raíz hace visible la voz baja.
      return Math.min(1, Math.sqrt(Math.max(0, s.audioLevel)));
    }
  }
  return null;
}
