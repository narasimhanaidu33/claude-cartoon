import React from "react";

export type Word = { w: string; s: number; e: number; who: string };

// Up to 5 words / 26 characters, broken at punctuation.
export const chunk = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const len = cur.map((x) => x.w).join(" ").length;
    if (!next || next.who !== w.who || /[.?!,:]$/.test(w.w) || cur.length >= 5 || len + next.w.length > 26) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
};

export const Captions: React.FC<{ words: Word[]; cast: Record<string, { name: string }>; t: number; until: number }> = ({ words, cast, t, until }) => {
  if (t >= until) return null;
  const groups = chunk(words);
  const i = groups.findIndex((g, k) => t >= g[0].s - 0.05 && (k === groups.length - 1 || t < groups[k + 1][0].s - 0.05));
  if (i < 0) return null;
  const g = groups[i];
  if (t > g[g.length - 1].e + 0.45) return null;
  const punchline = g.length <= 2 && /[.?!]$/.test(g[g.length - 1].w) && (i === 0 || /[.?!]$/.test(groups[i - 1].slice(-1)[0].w));
  return (
    <div style={{ position: "absolute", top: 1350, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {cast[g[0].who] ? (
        <div style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 800, fontSize: 36, color: "#10121F", background: "#F2C14E", borderRadius: 14, padding: "4px 20px", marginBottom: 10, textTransform: "uppercase" }}>
          {cast[g[0].who].name}
        </div>
      ) : null}
      <div
        style={{
          maxWidth: 800,
          padding: "16px 34px",
          borderRadius: 26,
          background: "rgba(12,14,28,0.88)",
          border: `5px solid ${punchline ? "#F2C14E" : "transparent"}`,
          textAlign: "center",
          fontFamily: "Montserrat, sans-serif",
          fontWeight: 800,
          fontSize: 62,
          lineHeight: 1.2,
          textTransform: "uppercase",
          color: "#fff",
        }}
      >
        {g.map((w, k) => {
          const active = t >= w.s - 0.05 && (k === g.length - 1 || t < g[k + 1].s - 0.05);
          return (
            <span key={k} style={{ color: active ? "#F2C14E" : "#fff" }}>
              {w.w}
              {k < g.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};
