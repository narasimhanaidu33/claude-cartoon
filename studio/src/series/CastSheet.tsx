import React from "react";
import { AbsoluteFill } from "remotion";
import "@fontsource/montserrat/800.css";
import { Look, MOODS, Mood, Person } from "./Person";

export type CastSheetProps = { cast: Record<string, { name: string; look: Look }> };

// One row per character: the faces to check before any episode is rendered.
const SHOW: Mood[] = ["neutral", "smile", "worried", "shock", "angry", "sad"];

export const CastSheet: React.FC<CastSheetProps> = ({ cast }) => {
  const rows = Object.values(cast);
  return (
    <AbsoluteFill style={{ background: "#5C6580" }}>
      <svg width={1800} height={Math.max(1, rows.length) * 360}>
        {rows.map((c, r) => (
          <g key={c.name}>
            {SHOW.map((m, i) => (
              <svg key={m} x={i * 300} y={r * 360} width={300} height={360} viewBox="-270 -300 540 648">
                <Person look={c.look} face={MOODS[m]} />
              </svg>
            ))}
            <text x={12} y={r * 360 + 345} fill="#fff" fontFamily="Montserrat" fontWeight={800} fontSize={24}>
              {c.name}
            </text>
          </g>
        ))}
        {SHOW.map((m, i) => (
          <text key={m} x={i * 300 + 150} y={28} textAnchor="middle" fill="#fff" fontFamily="Montserrat" fontWeight={800} fontSize={24}>
            {m}
          </text>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
