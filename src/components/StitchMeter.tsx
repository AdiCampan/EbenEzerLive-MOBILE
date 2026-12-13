import React, { useEffect, useMemo, useRef, useState } from "react";
import { Svg, Path } from "react-native-svg";

import { colors } from "../theme/tokens";
import { litRows, motifCells, pushLevel, staticLevels, stitchPath } from "../theme/stitch";
import { useReducedMotion } from "../theme/useReducedMotion";

export type StitchMeterMode = "level" | "thread" | "off";

interface StitchMeterProps {
  // Nivel real 0..1 que se actualiza sin re-renderizar. null = no hay dato (se muestra un ritmo suave).
  levelRef?: React.MutableRefObject<number | null>;
  // level: sigue el audio; thread: hilo que se cose (reconectando); off: sin emisión.
  mode?: StitchMeterMode;
  color?: string;
  columns?: number;
}

const ROWS = 7;
const CELL = 9;
const TICK_MS = 100;
const THREAD_STEP_MS = 70;

// Medidor de audio hecho de puntadas de cruz: cada columna es un instante; arriba, lo más alto.
export const StitchMeter: React.FC<StitchMeterProps> = ({
  levelRef,
  mode = "level",
  color = colors.redOnDark,
  columns = 24,
}) => {
  const reduced = useReducedMotion();
  const [history, setHistory] = useState<number[]>(() => pushLevel([], 0, columns));
  const startRef = useRef(Date.now());

  useEffect(() => {
    if (mode === "off") {
      setHistory(pushLevel([], 0, columns));
      return undefined;
    }
    if (reduced) {
      setHistory(staticLevels(columns));
      return undefined;
    }
    const id = setInterval(() => {
      const elapsed = Date.now() - startRef.current;
      if (mode === "thread") {
        // Hilo: una sola puntada recorre la fila de abajo, una columna cada 70 ms.
        const at = Math.floor(elapsed / THREAD_STEP_MS) % columns;
        setHistory(Array.from({ length: columns }, (_, c) => (c === at ? 0.12 : 0)));
        return;
      }
      const real = levelRef?.current;
      const level =
        typeof real === "number"
          ? real
          : 0.3 + 0.25 * Math.sin(elapsed / 420) * Math.sin(elapsed / 1300 + 1); // sin dato: ritmo suave
      setHistory((h) => pushLevel(h, level, columns));
    }, TICK_MS);
    return () => clearInterval(id);
  }, [mode, reduced, columns, levelRef]);

  const width = columns * CELL;
  const height = ROWS * CELL;

  const { lit, loose } = useMemo(() => {
    const litCells: { x: number; y: number }[] = [];
    history.forEach((level, c) => {
      const n = litRows(level, ROWS);
      for (let r = 0; r < n; r += 1) litCells.push({ x: c, y: ROWS - 1 - r });
    });
    // Fila de abajo siempre presente, tenue: el hilo suelto sobre el que se cose.
    const base = Array.from({ length: columns }, (_, c) => ({ x: c, y: ROWS - 1 }));
    return { lit: stitchPath(litCells, CELL), loose: stitchPath(base, CELL) };
  }, [history, columns]);

  return (
    <Svg
      width="100%"
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Path d={loose} stroke={color} strokeWidth={1.4} strokeLinecap="round" opacity={0.28} fill="none" />
      <Path d={lit} stroke={color} strokeWidth={1.8} strokeLinecap="round" fill="none" />
    </Svg>
  );
};
