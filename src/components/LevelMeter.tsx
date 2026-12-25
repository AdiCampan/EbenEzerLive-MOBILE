import React, { useEffect, useRef, useState } from "react";
import { Svg, Rect } from "react-native-svg";

import { colors } from "../theme/tokens";
import { litRows, pushLevel, staticLevels } from "../theme/stitch";
import { useReducedMotion } from "../theme/useReducedMotion";

export type LevelMeterMode = "level" | "waiting" | "off";

interface LevelMeterProps {
  // Nivel real 0..1 que se actualiza sin re-renderizar. null = no hay dato (se muestra un ritmo suave).
  levelRef?: React.MutableRefObject<number | null>;
  // level: sigue el audio; waiting: un punto que avanza (reconectando); off: sin emisión.
  mode?: LevelMeterMode;
  color?: string;
  columns?: number;
}

const ROWS = 7;
const CELL = 9;
const TICK_MS = 100;
const WAITING_STEP_MS = 70;

// Medidor de audio en barras: cada columna es un instante; arriba, lo más alto.
export const LevelMeter: React.FC<LevelMeterProps> = ({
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
      if (mode === "waiting") {
        // Reconectando: una sola barra baja avanza una columna cada 70 ms.
        const at = Math.floor(elapsed / WAITING_STEP_MS) % columns;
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
      {history.map((level, c) => {
        const bar = Math.max(1, litRows(level, ROWS)) * CELL;
        return (
          <Rect
            key={c}
            x={c * CELL + 2}
            y={height - bar}
            width={CELL - 4}
            height={bar}
            rx={2}
            fill={color}
            opacity={level > 0.03 ? 1 : 0.28}
          />
        );
      })}
    </Svg>
  );
};
