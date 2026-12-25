import React, { useId } from "react";

// The series puppet: human proportions, soft shading, parametric expressions and mouth shapes for speech.
// Origin = between the eyes and the mouth (centre of the face). The head is about 340 wide and 450 tall.

export const INK = "#1B1210";

export type Look = {
  build: "man" | "woman";
  skin: string;
  hair: "messy" | "bob" | "long" | "swept" | "crop" | "bald" | "curly";
  hairColor: string;
  iris?: string;
  lips?: string;
  top: string;
  inner: string;
  pants: string;
  stubble?: boolean;
  bags?: boolean;
  glasses?: boolean;
  moustache?: boolean;
  age?: number; // above 40 adds lines
  // what makes one face different from another; all optional
  shape?: "round" | "long" | "soft" | "square"; // head outline instead of the default for the build
  eyes?: number; // eye size, 1 = normal
  eyeGap?: number; // moves the eyes apart (+) or together (-)
  nose?: number; // nose size
  mouthWidth?: number;
  lipSize?: number; // thickness of the lips
  browShape?: "straight" | "arched";
  freckles?: boolean;
  mole?: boolean;
  beard?: boolean;
  child?: boolean; // shorter body under the same size of head
};

// brow: inner/outer offset (+ = down). lid: upper eye opening. squint: lower lid raise. curve: mouth corners (+ = up).
// open: mouth opening. wide: mouth width. pupil: size. crease: frown lines.
export type Face = { bi: number; bo: number; lid: number; squint: number; curve: number; open: number; wide: number; pupil: number; crease: number; skew?: number };

export const MOODS = {
  neutral: { bi: 0, bo: 0, lid: 0.82, squint: 0, curve: 0.05, open: 0, wide: 1, pupil: 1, crease: 0 },
  worried: { bi: -26, bo: 10, lid: 0.95, squint: 0.1, curve: -0.35, open: 0.08, wide: 0.95, pupil: 1, crease: 0.8 },
  shock: { bi: -36, bo: -28, lid: 1.35, squint: 0, curve: -0.1, open: 0.95, wide: 0.9, pupil: 0.7, crease: 0.4 },
  fear: { bi: -30, bo: 4, lid: 1.22, squint: 0.1, curve: -0.5, open: 0.35, wide: 1.05, pupil: 0.65, crease: 1 },
  angry: { bi: 30, bo: -16, lid: 0.68, squint: 0.35, curve: -0.5, open: 0.05, wide: 1, pupil: 0.85, crease: 1 },
  sad: { bi: -30, bo: 18, lid: 0.55, squint: 0.15, curve: -0.9, open: 0, wide: 0.92, pupil: 1.1, crease: 0.6 },
  smile: { bi: -8, bo: -6, lid: 0.7, squint: 0.6, curve: 1, open: 0.22, wide: 1.12, pupil: 1, crease: 0 },
  smirk: { bi: 8, bo: -12, lid: 0.6, squint: 0.35, curve: 0.4, open: 0, wide: 1.05, pupil: 0.9, crease: 0, skew: 1 },
  closed: { bi: -12, bo: 4, lid: 0, squint: 0, curve: -0.15, open: 0, wide: 0.95, pupil: 1, crease: 0.6 },
  suspicious: { bi: 14, bo: -2, lid: 0.45, squint: 0.55, curve: -0.2, open: 0, wide: 0.95, pupil: 0.9, crease: 0.5, skew: -0.6 },
} satisfies Record<string, Face>;

export type Mood = keyof typeof MOODS;
export type Pose = "idle" | "phone" | "ear" | "back";

export const mixFace = (a: Face, b: Face, k: number): Face => {
  const m = (x = 0, y = 0) => x + (y - x) * k;
  return { bi: m(a.bi, b.bi), bo: m(a.bo, b.bo), lid: m(a.lid, b.lid), squint: m(a.squint, b.squint), curve: m(a.curve, b.curve), open: m(a.open, b.open), wide: m(a.wide, b.wide), pupil: m(a.pupil, b.pupil), crease: m(a.crease, b.crease), skew: m(a.skew, b.skew) };
};

// mouth while speaking: open 0..1, round 0..1 (o/u shapes), teeth
export type Speech = { open: number; round: number; teeth: boolean };

// mix a hex colour towards black (k<0) or white (k>0)
const tint = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k));
  return `rgb(${c.join(",")})`;
};

const HEADS = {
  man: "M 0 -235 C 110 -235 170 -165 172 -40 C 174 45 160 105 128 158 C 100 200 55 228 0 230 C -55 228 -100 200 -128 158 C -160 105 -174 45 -172 -40 C -170 -165 -110 -235 0 -235 Z",
  woman: "M 0 -232 C 105 -232 164 -160 164 -40 C 164 45 140 108 100 165 C 68 205 34 224 0 225 C -34 224 -68 205 -100 165 C -140 108 -164 45 -164 -40 C -164 -160 -105 -232 0 -232 Z",
};

const SHAPES = {
  // wide, flat jaw
  square: "M 0 -235 C 118 -235 178 -165 178 -40 L 176 110 C 172 165 128 212 70 226 Q 0 238 -70 226 C -128 212 -172 165 -176 110 L -178 -40 C -178 -165 -118 -235 0 -235 Z",
  // wide cheeks, short chin
  round: "M 0 -232 C 112 -232 174 -158 174 -36 C 174 62 158 120 112 164 C 74 198 38 210 0 210 C -38 210 -74 198 -112 164 C -158 120 -174 62 -174 -36 C -174 -158 -112 -232 0 -232 Z",
  // narrow, with a long pointed chin
  long: "M 0 -236 C 98 -236 154 -166 154 -40 C 154 48 126 122 84 184 C 52 228 24 250 0 250 C -24 250 -52 228 -84 184 C -126 122 -154 48 -154 -40 C -154 -166 -98 -236 0 -236 Z",
  // heavy, squared lower face with slack jowls
  soft: "M 0 -232 C 108 -232 166 -160 166 -40 C 166 30 160 90 150 132 C 136 190 70 226 0 226 C -70 226 -136 190 -150 132 C -160 90 -166 30 -166 -40 C -166 -160 -108 -232 0 -232 Z",
};

const Hair: React.FC<{ l: Look; id: string; back?: boolean }> = ({ l, id, back }) => {
  const fill = `url(#${id}hair)`;
  const p = { fill, stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const };
  const strand = { stroke: tint(l.hairColor, 0.3), strokeWidth: 5, fill: "none", strokeLinecap: "round" as const, opacity: 0.7 };
  if (back) {
    if (l.hair === "bob") return <path d="M 0 -268 C 150 -268 215 -150 212 20 C 212 110 225 170 205 205 Q 150 240 100 195 L -100 195 Q -150 240 -205 205 C -225 170 -212 110 -212 20 C -215 -150 -150 -268 0 -268 Z" {...p} />;
    if (l.hair === "long") return <path d="M 0 -268 C 160 -268 215 -140 212 30 C 210 200 260 330 225 450 Q 140 500 90 410 L -90 410 Q -140 500 -225 450 C -260 330 -210 200 -212 30 C -215 -140 -160 -268 0 -268 Z" {...p} />;
    return null;
  }
  if (l.hair === "messy")
    return (
      <g>
        <path d="M -176 -20 C -200 -170 -130 -272 -5 -270 C 30 -298 80 -285 88 -262 C 165 -255 205 -165 176 -20 C 166 -70 158 -100 135 -128 C 120 -105 105 -112 100 -145 C 75 -110 45 -108 40 -148 C 0 -105 -45 -110 -50 -142 C -80 -105 -115 -100 -118 -132 C -150 -100 -162 -70 -176 -20 Z" {...p} />
        <path d="M -135 -180 C -100 -235 -50 -250 -5 -244 M -60 -185 C -30 -225 20 -235 65 -215 M 40 -255 C 95 -240 135 -205 150 -155" {...strand} />
      </g>
    );
  if (l.hair === "swept")
    return (
      <g>
        <path d="M -175 -25 C -198 -185 -110 -282 25 -276 C 150 -270 205 -185 176 -25 C 170 -95 150 -140 115 -158 C 50 -135 -40 -150 -95 -188 C -125 -140 -160 -115 -175 -25 Z" {...p} />
        <path d="M -85 -222 C -20 -180 60 -172 130 -196 M -70 -252 C 10 -222 80 -222 140 -232 M -130 -190 C -120 -220 -105 -238 -85 -250" {...strand} />
      </g>
    );
  if (l.hair === "bob" || l.hair === "long")
    return (
      <g>
        <path d="M -180 30 C -200 -160 -120 -268 5 -266 C 130 -264 200 -160 180 30 C 165 -20 155 -70 128 -112 C 80 -130 25 -160 0 -200 C -30 -135 -100 -105 -148 -80 C -162 -45 -170 -10 -180 30 Z" {...p} />
        <path d="M -5 -225 C -40 -185 -95 -160 -150 -125 M 25 -225 C 60 -190 110 -165 150 -115" {...strand} />
      </g>
    );
  if (l.hair === "curly") {
    // overlapping locks: outline them all first, then fill, so only the outer edge is inked
    const locks = [[-168, -70, 40], [-158, -135, 48], [-112, -198, 54], [-45, -232, 58], [35, -234, 58], [108, -202, 55], [156, -140, 50], [170, -72, 40], [-100, -150, 40], [-35, -168, 42], [38, -170, 42], [102, -150, 40]];
    return (
      <g>
        {locks.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={INK} stroke={INK} strokeWidth={14} />
        ))}
        {locks.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={l.hairColor} />
        ))}
        {locks.map(([x, y, r], i) => (
          <path key={i} d={`M ${x - r * 0.55} ${y} a ${r * 0.55} ${r * 0.55} 0 0 1 ${r * 0.8} ${-r * 0.45}`} {...strand} />
        ))}
      </g>
    );
  }
  if (l.hair === "crop")
    return (
      <g>
        <path d="M -174 -40 C -184 -175 -110 -256 0 -256 C 110 -256 184 -175 174 -40 C 158 -110 140 -150 85 -162 C 30 -150 -40 -168 -85 -162 C -140 -150 -158 -110 -174 -40 Z" {...p} />
        <path d="M -120 -195 C -70 -230 -10 -238 50 -228" {...strand} />
      </g>
    );
  return <path d="M -170 -70 C -196 -30 -192 30 -170 62 C -166 10 -160 -30 -148 -75 Z M 170 -70 C 196 -30 192 30 170 62 C 166 10 160 -30 148 -75 Z" {...p} />;
};

const Eye: React.FC<{ x: number; f: Face; blink: number; look: number; l: Look; id: string }> = ({ x, f, blink, look, l, id }) => {
  const side = Math.sign(x);
  const lid = f.lid * (1 - blink);
  const w = l.build === "woman" ? 46 : 43;
  const y = -22;
  if (lid < 0.12)
    return (
      <g stroke={INK} fill="none" strokeLinecap="round">
        <path d={`M ${x - w} ${y} Q ${x} ${y + 20} ${x + w} ${y - 2}`} strokeWidth={8} />
        {l.build === "woman" ? <path d={`M ${x + side * w} ${y} l ${side * 13} -7`} strokeWidth={6} /> : null}
      </g>
    );
  const top = y - 30 * lid;
  const bot = y + 17 - 11 * f.squint;
  const upper = `M ${x - w} ${y} C ${x - w * 0.55} ${top - 4} ${x + w * 0.5} ${top - 4} ${x + w} ${y - 3}`;
  const shape = `${upper} C ${x + w * 0.5} ${bot + 6} ${x - w * 0.5} ${bot + 6} ${x - w} ${y} Z`;
  const ix = x + look * 14;
  return (
    <g>
      {/* socket shadow and lid crease */}
      <ellipse cx={x} cy={y - 8} rx={w + 14} ry={38} fill={`url(#${id}socket)`} />
      <path d={`M ${x - w + 6} ${top - 8} Q ${x} ${top - 26} ${x + w - 2} ${top - 11}`} stroke={tint(l.skin, -0.42)} strokeWidth={4} fill="none" strokeLinecap="round" />
      <clipPath id={`${id}e${side}`}>
        <path d={shape} />
      </clipPath>
      <path d={shape} fill="#F3ECE6" />
      <g clipPath={`url(#${id}e${side})`}>
        <circle cx={ix} cy={y - 3} r={22} fill={l.iris ?? "#5B3A24"} />
        <circle cx={ix} cy={y - 3} r={22} fill="none" stroke="#1C0F08" strokeWidth={5} />
        <circle cx={ix} cy={y - 3} r={10 * f.pupil} fill="#0A0504" />
        <circle cx={ix + 8} cy={y - 11} r={5.5} fill="#fff" />
        <circle cx={ix - 7} cy={y + 5} r={2.5} fill="#fff" opacity={0.7} />
        <path d={upper} stroke="#3B2117" strokeWidth={18} fill="none" opacity={0.28} />
      </g>
      <path d={upper} stroke={INK} strokeWidth={l.build === "woman" ? 9 : 7} fill="none" strokeLinecap="round" />
      <path d={`M ${x + w - 4} ${y} C ${x + w * 0.5} ${bot + 7} ${x - w * 0.5} ${bot + 7} ${x - w + 6} ${y + 2}`} stroke={tint(l.skin, -0.5)} strokeWidth={4} fill="none" />
      {l.build === "woman" ? <path d={`M ${x + side * (w - 2)} ${y - 5} q ${side * 12} -3 ${side * 19} -15 M ${x + side * (w - 16)} ${y - 15} q ${side * 9} -5 ${side * 13} -14`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" /> : null}
    </g>
  );
};

const Mouth: React.FC<{ f: Face; speech?: Speech; l: Look; id: string }> = ({ f, speech, l, id }) => {
  const open = speech ? Math.max(speech.open, f.open * 0.35) : f.open;
  const round = speech?.round ?? (f.open > 0.6 ? 0.6 : 0);
  const w = (l.build === "woman" ? 58 : 64) * f.wide * (1 - 0.34 * round) * (l.mouthWidth ?? 1);
  const thick = l.lipSize ?? 1;
  const curve = f.curve * (speech ? 0.6 : 1);
  const skew = (f.skew ?? 0) * 12;
  const y = 130;
  const ly = y - curve * 20 + skew * 0.5; // left corner
  const ry = y - curve * 20 - skew; // right corner
  const h = open * 62;
  const up = y - 6 + curve * 6 - h * 0.18; // inner edge of the upper lip
  const low = y + 2 + curve * 12 + h * 0.82; // inner edge of the lower lip
  const lip = l.lips ?? (l.build === "woman" ? "#B4525A" : tint(l.skin, -0.24));
  const inner = `M ${-w} ${ly} C ${-w * 0.5} ${up} ${w * 0.5} ${up} ${w} ${ry} C ${w * 0.5} ${low} ${-w * 0.5} ${low} ${-w} ${ly} Z`;
  const teeth = speech?.teeth || (f.curve > 0.5 && open > 0.1);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {h > 3 ? (
        <g>
          <clipPath id={`${id}m`}>
            <path d={inner} />
          </clipPath>
          <path d={inner} fill="#35100F" />
          <g clipPath={`url(#${id}m)`}>
            {teeth || h > 20 ? <rect x={-w} y={Math.min(ly, up) - 6} width={w * 2} height={Math.max(14, h * 0.3) + (ly - up > 0 ? ly - up : 0)} fill="#F1EADF" /> : null}
            {h > 24 ? <ellipse cx={0} cy={low - 2} rx={w * 0.62} ry={h * 0.28} fill="#A8454A" /> : null}
          </g>
        </g>
      ) : null}
      {/* upper lip with a cupid's bow */}
      <path d={`M ${-w} ${ly} C ${-w * 0.55} ${up - 13 * thick} ${-w * 0.25} ${up - 19 * thick} 0 ${up - 10 * thick} C ${w * 0.25} ${up - 19 * thick} ${w * 0.55} ${up - 13 * thick} ${w} ${ry} C ${w * 0.5} ${up} ${-w * 0.5} ${up} ${-w} ${ly} Z`} fill={tint(lip === l.lips ? lip : l.build === "woman" ? "#A8454F" : l.skin, l.build === "woman" ? -0.05 : -0.36)} />
      {/* lower lip */}
      <path d={`M ${-w} ${ly} C ${-w * 0.5} ${low} ${w * 0.5} ${low} ${w} ${ry} C ${w * 0.55} ${low + 24 * thick} ${-w * 0.55} ${low + 24 * thick} ${-w} ${ly} Z`} fill={lip} />
      <path d={`M ${-w * 0.3} ${low + 11} Q 0 ${low + 15} ${w * 0.3} ${low + 11}`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.22} />
      <path d={`M ${-w} ${ly} C ${-w * 0.5} ${up} ${w * 0.5} ${up} ${w} ${ry}`} stroke={INK} strokeWidth={5} fill="none" />
      <path d={`M ${-w - 4} ${ly - 5} q 2 6 7 9 M ${w + 4} ${ry - 5} q -2 6 -7 9`} stroke={tint(l.skin, -0.5)} strokeWidth={4} fill="none" />
    </g>
  );
};

const Hand: React.FC<{ skin: string }> = ({ skin }) => (
  <g fill={skin} stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <path d="M -40 -30 C -10 -55 40 -48 46 -6 C 50 30 30 56 -8 52 C -38 48 -48 20 -40 -30 Z" />
    {[-30, -8, 14, 34].map((y, i) => (
      <rect key={y} x={-76 + i * 3} y={y - 10} width={62} height={21} rx={10.5} />
    ))}
  </g>
);

const Phone: React.FC = () => (
  <g>
    <rect x={-60} y={-125} width={120} height={232} rx={22} fill="#11141F" stroke={INK} strokeWidth={7} />
    <rect x={-48} y={-113} width={46} height={66} rx={16} fill="#232A42" />
    <circle cx={-25} cy={-96} r={12} fill="#0A0C14" />
    <circle cx={-25} cy={-64} r={12} fill="#0A0C14" />
  </g>
);

const Arm: React.FC<{ d: string; color: string }> = ({ d, color }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={INK} strokeWidth={102} />
    <path d={d} stroke={color} strokeWidth={88} />
    <path d={d} stroke="#000" strokeOpacity={0.14} strokeWidth={30} transform="translate(20 4)" />
  </g>
);

export type Prop = "envelope" | "pot" | "key" | "keys" | "bowl" | "brush" | "photo";

const Held: React.FC<{ prop: Prop }> = ({ prop }) => (
  <g stroke={INK} strokeWidth={7} strokeLinejoin="round">
    {prop === "envelope" ? (
      <g>
        <rect x={-120} y={-80} width={240} height={160} rx={8} fill="#EBDDBB" />
        <path d="M -120 -76 L 0 14 L 120 -76" fill="none" />
      </g>
    ) : null}
    {prop === "photo" ? (
      <g>
        <rect x={-105} y={-125} width={210} height={240} rx={6} fill="#EFE7D2" />
        <rect x={-85} y={-105} width={170} height={165} fill="#C9A77A" />
        <circle cx={-30} cy={-35} r={30} fill="#D9A47E" />
        <circle cx={35} cy={-15} r={24} fill="#2B1B14" />
        <path d="M -75 60 q 45 -80 90 0 q 30 -55 60 0 Z" fill="#3E4A5E" />
      </g>
    ) : null}
    {prop === "pot" ? (
      <g fill="#B5452F">
        <path d="M -100 0 h 200 l -16 110 q -10 34 -50 34 h -68 q -40 0 -50 -34 Z" />
        <rect x={-112} y={-22} width={224} height={28} rx={12} fill="#8E3524" />
      </g>
    ) : null}
    {prop === "bowl" ? (
      <g>
        <path d="M -105 -10 q 12 100 105 100 q 93 0 105 -100 Z" fill="#C3C9DA" />
        <ellipse cx={0} cy={-10} rx={105} ry={28} fill="#9B5A2E" />
      </g>
    ) : null}
    {prop === "brush" ? (
      <g fill="#8A5A34">
        <rect x={-22} y={-150} width={44} height={120} rx={14} />
        <rect x={-14} y={-20} width={28} height={80} rx={12} />
      </g>
    ) : null}
    {prop === "key" || prop === "keys" ? (
      <g fill="#E3B95E">
        <circle cx={0} cy={-50} r={34} />
        <path d="M -10 -20 h 22 v 95 h 30 v 20 h -30 v 18 h 24 v 20 h -46 Z" />
        {prop === "keys" ? <path d="M -26 -26 l -52 90 l 18 10 l 52 -90 Z" fill="#A8A8B4" /> : null}
      </g>
    ) : null}
  </g>
);

export type PersonProps = {
  armR?: [number, number]; // where the hand is, when the arm is doing something
  armL?: [number, number];
  prop?: Prop; // held in the right hand
  stride?: number; // walking phase in radians
  look: Look;
  face: Face;
  speech?: Speech;
  pose?: Pose;
  gaze?: number; // -1..1
  blink?: number; // 0..1
  breathe?: number;
  rim?: string;
  tears?: boolean;
  wet?: boolean;
};

export const Person: React.FC<PersonProps> = ({ look: l, face: f, speech, pose = "idle", gaze = 0, blink = 0, breathe = 0, rim = "#7FA2D8", tears, wet, armR, armL, prop, stride }) => {
  const id = useId().replace(/:/g, "");
  const back = pose === "back";
  const man = l.build === "man";
  const head = l.shape ? SHAPES[l.shape] : HEADS[l.build];
  const sw = man ? 250 : 208; // shoulder half width
  const hand = (x: number) => <path transform={`translate(${x} 858)`} d="M -30 -34 C -40 20 -26 62 0 64 C 30 62 38 18 28 -34 Z" fill={l.skin} stroke={INK} strokeWidth={6} />;
  const child = l.child ? "translate(0 290) scale(0.82 0.62) translate(0 -290)" : undefined;
  // an arm from the shoulder to any point, with the elbow hanging below and outside
  const acting = (side: 1 | -1, [x, y]: [number, number]) => {
    const sx = side * (sw - 38);
    return (
      <g>
        <Arm color={l.top} d={`M ${sx} 420 Q ${(sx + x) / 2 + side * 90} ${(420 + y) / 2 + 150} ${x} ${y}`} />
        <circle cx={x} cy={y} r={44} fill={l.skin} stroke={INK} strokeWidth={6} />
        {side === 1 && prop ? (
          <g transform={`translate(${x} ${y})`}>
            <Held prop={prop} />
          </g>
        ) : null}
      </g>
    );
  };
  return (
    <g>
      <defs>
        <linearGradient id={`${id}skin`} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor={tint(l.skin, 0.1)} />
          <stop offset="0.55" stopColor={l.skin} />
          <stop offset="1" stopColor={tint(l.skin, -0.2)} />
        </linearGradient>
        <linearGradient id={`${id}hair`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={tint(l.hairColor, 0.16)} />
          <stop offset="0.6" stopColor={l.hairColor} />
          <stop offset="1" stopColor={tint(l.hairColor, -0.35)} />
        </linearGradient>
        <radialGradient id={`${id}socket`}>
          <stop offset="0.35" stopColor="#5A2E22" stopOpacity={0.2} />
          <stop offset="1" stopColor="#5A2E22" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}flush`}>
          <stop offset="0" stopColor="#D8665A" stopOpacity={0.3} />
          <stop offset="1" stopColor="#D8665A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}rim`} cx="0" cy="0.55" r="0.6">
          <stop offset="0" stopColor={rim} stopOpacity={0.38} />
          <stop offset="1" stopColor={rim} stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${id}h`}>
          <path d={head} />
        </clipPath>
      </defs>
      {!back ? <Hair l={l} id={id} back /> : null}
      <g transform={child}>
      {/* legs and shoes */}
      {stride === undefined ? (
        <g>
      <path d="M -140 800 L -128 1400 L -34 1400 L 0 920 L 34 1400 L 128 1400 L 140 800 Z" fill={l.pants} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -150 1396 h 125 q 8 40 -24 44 h -90 q -30 -8 -11 -44 Z M 150 1396 h -125 q -8 40 24 44 h 90 q 30 -8 11 -44 Z" fill={INK} />
        </g>
      ) : (
        [-1, 1].map((side) => (
          <g key={side} transform={`rotate(${side * Math.sin(stride) * 13} ${side * 60} 820)`}>
            <path d={`M ${side * 140} 800 L ${side * 128} 1400 L ${side * 34} 1400 L 0 800 Z`} fill={l.pants} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <path d={`M ${side * 25} 1396 h ${side * 125} q ${side * 8} 40 ${-side * 24} 44 h ${-side * 90} q ${-side * 30} -8 ${-side * 11} -44 Z`} fill={INK} />
          </g>
        ))
      )}
      {/* neck */}
      <path d={man ? "M -82 130 L -90 310 L 90 310 L 82 130 Z" : "M -58 130 L -66 310 L 66 310 L 58 130 Z"} fill={tint(l.skin, -0.14)} stroke={INK} strokeWidth={7} />
      <path d={man ? "M -82 160 Q 0 270 82 160 L 84 210 Q 0 300 -84 210 Z" : "M -60 165 Q 0 262 60 165 L 61 210 Q 0 290 -61 210 Z"} fill="#3A1A10" opacity={0.22} />
      <g transform={`translate(0 ${breathe})`}>
        <path d={`M ${man ? -84 : -62} 284 C ${-sw * 0.6} 306 ${-sw} 318 ${-sw} 420 L ${man ? -180 : -150} 850 L ${man ? 180 : 162} 850 L ${sw} 420 C ${sw} 318 ${sw * 0.6} 306 ${man ? 84 : 62} 284 Z`} fill={l.top} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {!back ? (
          <g strokeLinejoin="round">
            <path d={`M ${man ? -82 : -60} 286 L 0 ${man ? 520 : 470} L ${man ? 82 : 60} 286 Q 0 330 ${man ? -82 : -60} 286 Z`} fill={l.inner} stroke={INK} strokeWidth={6} />
            <path d={`M ${man ? -84 : -62} 284 L ${man ? -132 : -108} 372 L -84 386 L 0 560 M ${man ? 84 : 62} 284 L ${man ? 132 : 108} 372 L 84 386 L 0 560`} fill="none" stroke={INK} strokeWidth={6} />
          </g>
        ) : null}
        <path d={`M ${sw * 0.25} 302 C ${sw * 0.7} 312 ${sw} 330 ${sw} 420 L ${man ? 180 : 162} 850 L 70 850 Z`} fill="#000" opacity={0.18} />
        {armL ? null : <Arm color={l.top} d={`M ${-sw + 38} 410 Q ${-sw - 18} 570 ${-sw + 4} 830`} />}
        {armL ? null : hand(-sw + 4)}
        {(pose === "idle" || back) && !armR ? (
          <g>
            <Arm color={l.top} d={`M ${sw - 38} 410 Q ${sw + 18} 570 ${sw - 4} 830`} />
            {hand(sw - 4)}
          </g>
        ) : null}
      </g>
      </g>
      {/* head */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 170} 14) scale(${s} 1)`}>
          <path d="M -6 -44 C 30 -62 46 -30 38 4 C 34 34 16 56 -4 50 Z" fill={l.skin} stroke={INK} strokeWidth={7} />
          <path d="M 6 -26 C 26 -30 28 -4 14 8 C 8 16 16 24 6 30" stroke={tint(l.skin, -0.45)} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <path d={head} fill={`url(#${id}skin)`} />
      {back ? (
        <path d={head} fill={l.hair === "bald" ? `url(#${id}skin)` : `url(#${id}hair)`} />
      ) : (
        <g clipPath={`url(#${id}h)`}>
          <path d="M 120 -240 C 150 -60 140 60 90 150 C 55 205 10 232 -10 236 L 200 250 L 200 -240 Z" fill="#4A2012" opacity={0.17} />
          <rect x={-180} y={-236} width={360} height={470} fill={`url(#${id}rim)`} />
          {[-1, 1].map((s) => (
            <ellipse key={s} cx={s * 108} cy={62} rx={52} ry={34} fill={`url(#${id}flush)`} />
          ))}
          {l.stubble ? (
            <path d="M -172 40 C -130 110 -90 100 -66 112 Q 0 86 66 112 C 90 100 130 110 172 40 L 160 245 L -160 245 Z" fill={l.hairColor} opacity={0.16} />
          ) : null}
        </g>
      )}
      <path d={head} fill="none" stroke={INK} strokeWidth={8} />
      {!back ? (
        <g>
          {[-1, 1].map((s) => {
            const x = s * (78 + (l.eyeGap ?? 0));
            return (
              <g key={s} transform={`translate(${x} -22) scale(${l.eyes ?? 1}) translate(${-x} 22)`}>
                <Eye x={x} f={f} blink={blink} look={gaze} l={l} id={id} />
              </g>
            );
          })}
          {/* brows: filled and tapered */}
          {[-1, 1].map((s) => {
            const skew = s * (f.skew ?? 0) * -9;
            const inY = -82 + f.bi + skew;
            const outY = -82 + f.bo + skew;
            const th = man ? 20 : 11;
            const mid = l.browShape === "straight" ? (inY + outY) / 2 : Math.min(inY, outY) - (l.browShape === "arched" ? 30 : 14);
            return <path key={s} d={`M ${s * 30} ${inY} Q ${s * 80} ${mid - th} ${s * 132} ${outY} Q ${s * 80} ${mid + 2} ${s * 32} ${inY + th} Z`} fill={l.hair === "bald" ? "#75706B" : tint(l.hairColor, -0.2)} stroke={INK} strokeWidth={man ? 4 : 2} strokeLinejoin="round" />;
          })}
          {f.crease > 0.05 ? <path d="M -13 -116 q -7 22 1 40 M 13 -116 q 7 22 -1 40" stroke={tint(l.skin, -0.45)} strokeWidth={5} fill="none" strokeLinecap="round" opacity={f.crease} /> : null}
          {(l.age ?? 0) > 40 ? <path d="M -70 -150 q 70 -14 140 0 M -56 -128 q 56 -10 112 0 M -138 -22 l -20 -6 M -138 -10 l -19 6 M 138 -22 l 20 -6 M 138 -10 l 19 6" stroke={tint(l.skin, -0.38)} strokeWidth={4} fill="none" strokeLinecap="round" /> : null}
          {l.bags ? <path d="M -114 14 q 36 18 70 2 M 44 16 q 34 16 70 -2" stroke="#8A4C58" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55} /> : null}
          {/* nose: bridge shadow, tip and nostrils */}
          <g transform={`translate(0 50) scale(${l.nose ?? 1}) translate(0 -50)`}>
          <path d="M 10 -36 C 16 0 24 30 34 52 C 40 66 22 72 6 68 C 14 40 8 0 10 -36 Z" fill="#6E3420" opacity={0.17} />
          <path d={`M ${man ? -34 : -26} 58 Q ${man ? -44 : -34} 74 ${man ? -22 : -18} 76 M ${man ? 34 : 26} 58 Q ${man ? 44 : 34} 74 ${man ? 22 : 18} 76 M -13 76 Q 0 87 13 76`} stroke={tint(l.skin, -0.52)} strokeWidth={6} fill="none" strokeLinecap="round" />
          <ellipse cx={-4} cy={52} rx={11} ry={8} fill="#fff" opacity={0.18} />
          </g>
          {l.freckles ? (
            <g fill={tint(l.skin, -0.38)} opacity={0.6}>
              {[[-112, 44], [-92, 56], [-70, 42], [-86, 30], [-56, 58], [112, 44], [92, 56], [70, 42], [86, 30], [56, 58], [-20, 30], [22, 34]].map(([x, y]) => (
                <circle key={`${x} ${y}`} cx={x} cy={y} r={4} />
              ))}
            </g>
          ) : null}
          {l.mole ? <circle cx={66} cy={104} r={7} fill="#3A1F14" /> : null}
          {/* smile and frown lines */}
          {Math.abs(f.curve) > 0.3 || (l.age ?? 0) > 40 ? <path d="M -52 76 Q -82 100 -86 132 M 52 76 Q 82 100 86 132" stroke={tint(l.skin, -0.4)} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55} /> : null}
          {l.beard ? (
            <path clipPath={`url(#${id}h)`} d="M -180 20 C -150 70 -120 96 -84 92 C -56 88 -30 92 0 100 C 30 92 56 88 84 92 C 120 96 150 70 180 20 L 180 260 L -180 260 Z M -74 128 C -60 176 60 176 74 128 C 40 110 -40 110 -74 128 Z" fill={`url(#${id}hair)`} fillRule="evenodd" opacity={0.94} />
          ) : null}
          <Mouth f={f} speech={speech} l={l} id={id} />
          <path d="M -28 196 Q 0 206 28 196" stroke={tint(l.skin, -0.3)} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
          {l.moustache ? <path d="M -84 138 C -60 92 -20 90 0 108 C 20 90 60 92 84 138 C 52 116 24 118 0 122 C -24 118 -52 116 -84 138 Z" fill={`url(#${id}hair)`} stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : null}
          {l.glasses ? (
            <g fill="#CFE4FF" fillOpacity={0.1} stroke={INK} strokeWidth={7}>
              <rect x={-138} y={-60} width={112} height={80} rx={26} />
              <rect x={26} y={-60} width={112} height={80} rx={26} />
              <path d="M -26 -32 Q 0 -44 26 -32 M -138 -34 L -170 -26 M 138 -34 L 170 -26" fill="none" />
            </g>
          ) : null}
          {tears ? <path d="M -100 6 C -108 50 -92 80 -102 128 M 104 10 C 112 46 98 74 106 108" stroke="#CDE8FF" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.75} /> : null}
        </g>
      ) : null}
      <Hair l={l} id={id} />
      {back && l.hair !== "bald" ? <path d={head} fill={`url(#${id}hair)`} stroke={INK} strokeWidth={8} /> : null}
      {wet ? (
        <g fill="#D5ECFF" opacity={0.75}>
          {[[-130, -60], [-108, 100], [124, -55], [112, 120], [-30, -190], [66, -140], [140, 50]].map(([x, y], i) => (
            <path key={i} d={`M ${x} ${y} q 11 20 0 27 q -11 -7 0 -27 Z`} />
          ))}
        </g>
      ) : null}
      <g transform={child}>
        {armL ? acting(-1, armL) : null}
        {armR ? acting(1, armR) : null}
      </g>
      {pose === "phone" ? (
        <g>
          <Arm color={l.top} d={`M ${sw - 38} 410 Q ${sw + 80} 690 110 600`} />
          <g transform="translate(72 556) rotate(-10)">
            <Phone />
            <g transform="translate(56 40)">
              <Hand skin={l.skin} />
            </g>
          </g>
        </g>
      ) : null}
      {pose === "ear" ? (
        <g>
          <Arm color={l.top} d={`M ${sw - 38} 410 Q 360 470 235 150`} />
          <g transform="translate(196 44) rotate(-12)">
            <Phone />
            <g transform="translate(46 46)">
              <Hand skin={l.skin} />
            </g>
          </g>
        </g>
      ) : null}
    </g>
  );
};
