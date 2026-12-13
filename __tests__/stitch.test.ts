import {
  MOTIFS,
  MOTIF_ROWS,
  litRows,
  motifCells,
  pushLevel,
  readInboundAudioLevel,
  staticLevels,
  stitchPath,
} from "../src/theme/stitch";

describe("stitch", () => {
  it("todos los motivos tienen 9 filas del mismo ancho", () => {
    Object.values(MOTIFS).forEach((rows) => {
      expect(rows).toHaveLength(MOTIF_ROWS);
      rows.forEach((r) => expect(r).toHaveLength(rows[0].length));
    });
  });

  it("motifCells cuenta las puntadas y stitchPath dibuja dos diagonales por celda", () => {
    const cells = motifCells(["#.", ".#"]);
    expect(cells).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
    expect((stitchPath(cells, 10).match(/M/g) ?? []).length).toBe(4);
  });

  it("litRows: silencio = 0 y nunca pasa del máximo", () => {
    expect(litRows(0, 7)).toBe(0);
    expect(litRows(0.02, 7)).toBe(0);
    expect(litRows(0.05, 7)).toBe(1);
    expect(litRows(1, 7)).toBe(7);
    expect(litRows(5, 7)).toBe(7);
  });

  it("staticLevels da columnas entre 0 y 1", () => {
    const l = staticLevels(20);
    expect(l).toHaveLength(20);
    l.forEach((v) => {
      expect(v).toBeGreaterThan(0);
      expect(v).toBeLessThanOrEqual(1);
    });
  });

  it("pushLevel mantiene el tamaño y acota el valor", () => {
    let h: number[] = [];
    for (let i = 0; i < 30; i += 1) h = pushLevel(h, i % 2 ? 2 : -1, 10);
    expect(h).toHaveLength(10);
    expect(Math.max(...h)).toBe(1);
    expect(Math.min(...h)).toBe(0);
    expect(pushLevel([], NaN, 4)).toEqual([0, 0, 0, 0]);
  });

  it("readInboundAudioLevel lee inbound-rtp de audio y devuelve null sin dato", () => {
    const report = new Map<string, unknown>([
      ["a", { type: "inbound-rtp", kind: "video" }],
      ["b", { type: "inbound-rtp", kind: "audio", audioLevel: 0.25 }],
    ]);
    expect(readInboundAudioLevel(report)).toBeCloseTo(0.5);
    expect(readInboundAudioLevel(new Map([["a", { type: "inbound-rtp", kind: "audio" }]]))).toBeNull();
    expect(readInboundAudioLevel(null)).toBeNull();
    expect(readInboundAudioLevel([{ type: "inbound-rtp", mediaType: "audio", audioLevel: 1 }])).toBe(1);
  });
});
