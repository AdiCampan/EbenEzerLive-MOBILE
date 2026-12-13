import React from "react";
import { Svg, Defs, Path, Pattern, Rect } from "react-native-svg";

import { MOTIFS, MOTIF_ROWS, motifCells, stitchPath, type MotifName } from "../theme/stitch";

interface MotifProps {
  name: MotifName;
  color: string;
  cell?: number;
  dashed?: boolean;
  faded?: boolean;
}

// Franja de puntadas que se repite a lo ancho. Decorativa: se oculta a los lectores de pantalla.
export const Motif: React.FC<MotifProps> = ({ name, color, cell = 7, dashed = false, faded = false }) => {
  const rows = MOTIFS[name] ?? MOTIFS.rombo;
  const cols = rows[0].length;
  const gap = 2;
  const tileW = (cols + gap) * cell;
  const h = MOTIF_ROWS * cell;
  const d = stitchPath(motifCells(rows), cell);
  const patternId = `motif-${name}`;
  return (
    <Svg
      width="100%"
      height={h}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Defs>
        <Pattern id={patternId} width={tileW} height={h} patternUnits="userSpaceOnUse">
          <Path
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeDasharray={dashed ? "1 3.5" : undefined}
            opacity={faded ? 0.5 : 1}
          />
        </Pattern>
      </Defs>
      <Rect width="100%" height={h} fill={`url(#${patternId})`} />
    </Svg>
  );
};
