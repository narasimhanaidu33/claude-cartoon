import React from "react";
import { INK } from "./Person";

// Backgrounds, each a full 1080x1920 SVG group. `t` is seconds since the episode started.

export type SetName = "bedroom" | "hall" | "door" | "office" | "street" | "building" | "pier" | "memorial" | "dark" | "house" | "gate" | "yard" | "kitchen" | "eliseroom" | "fronthall" | "shed" | "cellarsteps" | "cellardoor" | "stairs";

export type Time = "night" | "morning" | "day" | "evening";
// sky top, sky horizon, ground, wall of the house
const SKY: Record<Time, [string, string, string, string]> = {
  night: ["#2A3152", "#6A4A66", "#141A26", "#232944"],
  morning: ["#9CC3EA", "#FFD2A6", "#6F8A5A", "#B9A28E"],
  day: ["#63B3F0", "#D9F0FF", "#7FAE55", "#D8C2A2"],
  evening: ["#5B4B86", "#F29A55", "#4A4038", "#7A5A60"],
};

const Sky: React.FC<{ time: Time; h: number; t: number }> = ({ time, h, t }) => (
  <g>
    <defs>
      <linearGradient id={`sky-${time}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.25" stopColor={SKY[time][0]} />
        <stop offset="1" stopColor={SKY[time][1]} />
      </linearGradient>
    </defs>
    <rect width={1080} height={h} fill={`url(#sky-${time})`} />
    {time === "morning" ? <circle cx={190} cy={620 - Math.min(90, t)} r={90} fill="#FFF0C2" /> : null}
    {time === "day" ? <circle cx={880} cy={250} r={100} fill="#FFF6B8" /> : null}
    {time === "evening" ? <circle cx={880} cy={700} r={110} fill="#FFC45E" /> : null}
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={((i * 430 + t * 14) % 1400) - 150} cy={230 + i * 130} rx={260} ry={46} fill={time === "night" ? "#414A70" : "#FFFFFF"} opacity={time === "night" ? 1 : 0.6} />
    ))}
  </g>
);

const S = { stroke: INK, strokeWidth: 8, strokeLinejoin: "round" as const };
const rnd = (i: number, m: number) => (i * 7919 + 131) % m;

const City: React.FC<{ y: number; h: number }> = ({ y, h }) => (
  <g>
    {Array.from({ length: 8 }, (_, i) => {
      const bh = h * (0.45 + rnd(i, 55) / 100);
      return <rect key={i} x={i * 140 - 20} y={y + h - bh} width={130} height={bh} fill="#141B33" />;
    })}
    {Array.from({ length: 90 }, (_, i) => (
      <rect key={i} x={rnd(i, 1070)} y={y + h * 0.45 + rnd(i * 3 + 1, Math.round(h * 0.55))} width={14} height={20} fill="#E7B25F" opacity={0.25 + rnd(i, 50) / 100} />
    ))}
  </g>
);

const Rain: React.FC<{ t: number; o?: number }> = ({ t, o = 0.35 }) => (
  <g stroke="#B9CBEA" strokeWidth={4} strokeLinecap="round" opacity={o}>
    {Array.from({ length: 90 }, (_, i) => {
      const y = (rnd(i, 2100) + t * 1900) % 2100 - 100;
      const x = rnd(i * 5 + 3, 1200) - y * 0.12;
      return <line key={i} x1={x} y1={y} x2={x - 9} y2={y + 70} />;
    })}
  </g>
);

export const GateBars: React.FC<{ open?: number }> = ({ open = 0 }) => (
  <g>
    {[0, 1].map((half) => {
      const hinge = half ? 975 : 105;
      return (
        <g key={half} transform={`translate(${hinge} 0) scale(${1 - 0.78 * open} 1) translate(${-hinge} 0)`} stroke="#11131C" fill="none">
          {Array.from({ length: 7 }, (_, i) => {
            const x = half ? 570 + i * 62 : 138 + i * 62;
            const top = 700 - Math.round(90 * (1 - Math.abs(x - 540) / 440));
            return (
              <g key={i}>
                <path d={`M ${x} ${top} V 1505`} strokeWidth={13} />
                <path d={`M ${x} ${top - 30} l 14 30 l -14 14 l -14 -14 Z`} fill="#11131C" strokeWidth={4} />
              </g>
            );
          })}
          <path d={half ? "M 545 780 H 972 M 545 1440 H 972" : "M 108 780 H 535 M 108 1440 H 535"} strokeWidth={20} />
        </g>
      );
    })}
    {[0, 975].map((x) => (
      <g key={x}>
        <rect x={x} y={640} width={105} height={890} fill="#8B8078" {...S} />
        {[760, 900, 1040, 1180, 1320].map((y) => (
          <path key={y} d={`M ${x} ${y} h 105`} stroke={INK} strokeWidth={4} opacity={0.5} />
        ))}
        <rect x={x - 12} y={610} width={129} height={46} rx={10} fill="#A69A90" {...S} />
      </g>
    ))}
  </g>
);

// The father's house. Drawn standing on y = 1115, between x = 225 and 855.
const House: React.FC<{ time: Time }> = ({ time }) => {
  const night = time === "night";
  const wall = night ? "#39405E" : SKY[time][3];
  const roof = night ? "#1A1F33" : "#7A3E34";
  const glass = night ? "#10142A" : "#5E7896";
  return (
    <g>
      <rect x={668} y={545} width={62} height={150} fill={roof} {...S} />
      <path d="M 225 770 L 540 560 L 855 770 Z" fill={roof} {...S} />
      <rect x={265} y={765} width={550} height={350} fill={wall} {...S} />
      {[[315, 815], [480, 815], [645, 815], [315, 970], [645, 970]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width={120} height={100} fill={night && i === 2 ? "#FFD287" : glass} {...S} />
          <path d={`M ${x + 60} ${y} v 100 M ${x} ${y + 50} h 120`} stroke={INK} strokeWidth={6} />
        </g>
      ))}
      <rect x={490} y={955} width={100} height={160} fill="#4A2F28" {...S} />
      <circle cx={570} cy={1040} r={9} fill="#D9B36A" />
    </g>
  );
};

const Window: React.FC<{ x: number; y: number; w: number; h: number; t: number; time?: Time; city?: boolean }> = ({ x, y, w, h, t, time = "night", city }) => (
  <g>
    <svg x={x} y={y} width={w} height={h} viewBox={`${x} ${y} ${w} ${h}`}>
      <rect x={x} y={y} width={w} height={h} fill={time === "night" ? "#1D2746" : SKY[time][0]} />
      {city ? (
        <g>
          <City y={y} h={h} />
          <Rain t={t} o={0.3} />
        </g>
      ) : (
        <g>
          {time === "night" ? (
            <circle cx={x + w * 0.72} cy={y + h * 0.2} r={w * 0.09} fill="#D9E2F5" />
          ) : (
            <g>
              <rect x={x} y={y + h * 0.5} width={w} height={h * 0.5} fill={SKY[time][1]} />
              <circle cx={x + w * 0.3} cy={y + h * 0.42} r={w * 0.13} fill="#FFF0C2" />
            </g>
          )}
          {[0.18, 0.82].map((f) => (
            <circle key={f} cx={x + w * f} cy={y + h * 0.66} r={w * 0.24} fill={time === "night" ? "#1E3230" : "#4E7C46"} />
          ))}
          <rect x={x} y={y + h * 0.74} width={w} height={h * 0.26} fill={time === "night" ? "#17202C" : SKY[time][2]} />
        </g>
      )}
    </svg>
    <path d={`M ${x} ${y} h ${w} v ${h} h ${-w} Z M ${x + w / 2} ${y} v ${h}`} fill="none" stroke="#0C1022" strokeWidth={26} />
  </g>
);

export const Set: React.FC<{ name: SetName; t: number; time?: Time; open?: number }> = ({ name, t, time = "night", open = 0 }) => {
  if (name === "house")
    // the same house as beyond the gate, seen from nearer; `t` keeps the clouds moving
    return (
      <g>
        {time === "night" ? <rect width={1080} height={1920} fill="#242C4A" /> : <Sky time={time} h={1400} t={t} />}
        <rect y={1330} width={1080} height={590} fill={time === "night" ? "#17202C" : SKY[time][2]} />
        <g transform="translate(540 1370) scale(1.35) translate(-540 -1115)">
          <House time={time} />
        </g>
        <path d="M 479 1370 H 600 L 840 1920 H 240 Z" fill={time === "night" ? "#3A4054" : "#CDB999"} {...S} />
      </g>
    );
  // the front garden seen from the house: no house in view, only the wall and the closed gate
  if (name === "yard")
    return (
      <g>
        {time === "night" ? <rect width={1080} height={1920} fill="#242C4A" /> : <Sky time={time} h={1120} t={t} />}
        <rect y={1080} width={1080} height={840} fill={time === "night" ? "#17202C" : SKY[time][2]} />
        <path d="M 455 1100 H 625 L 790 1920 H 290 Z" fill={time === "night" ? "#3A4054" : "#CDB999"} {...S} />
        <g transform="translate(540 1100) scale(0.75) translate(-540 -1505)">
          <GateBars />
        </g>
        <path d="M -20 880 H 140 V 1100 H -20 Z M 940 880 H 1100 V 1100 H 940 Z" fill="#8B8078" {...S} />
      </g>
    );
  if (name === "gate") {
    // seen from the road: the house stands on its own ground beyond the gate, with a path leading to the door.
    // The bars are GateBars, drawn separately so people can stand behind them.
    const night = time === "night";
    const ground = night ? "#17202C" : SKY[time][2];
    return (
      <g>
        {night ? <rect width={1080} height={1920} fill="#242C4A" /> : <Sky time={time} h={1120} t={t} />}
        <rect y={1080} width={1080} height={840} fill={ground} />
        <House time={time} />
        <path d="M 495 1115 L 585 1115 L 790 1520 H 290 Z" fill={night ? "#3A4054" : "#CDB999"} {...S} />
        {[[175, 1010], [905, 1010]].map(([x, y]) => (
          <g key={x}>
            <rect x={x - 20} y={y} width={40} height={130} fill="#4A3428" {...S} />
            <circle cx={x} cy={y - 60} r={105} fill={night ? "#1E3230" : "#4E7C46"} {...S} />
          </g>
        ))}
        <rect y={1500} width={1080} height={420} fill={night ? "#10141F" : "#6E665C"} />
      </g>
    );
  }
  if (name === "kitchen")
    return (
      <g>
        <rect width={1080} height={1920} fill={time === "night" ? "#5C5A66" : time === "evening" ? "#8A6E66" : "#C9BBA8"} />
        <Window x={640} y={260} w={340} h={430} t={t} time={time} />
        <rect x={60} y={250} width={480} height={330} fill="#7A6A5C" {...S} />
        <path d="M 300 250 v 330" stroke={INK} strokeWidth={8} />
        <rect y={900} width={1080} height={110} fill="#8C7A68" {...S} />
        <rect y={1010} width={1080} height={910} fill="#4A3F3C" />
        <path d="M 180 0 v 150 l -80 90 h 160 l -80 -90" fill="#2B2730" {...S} />
        <ellipse cx={180} cy={420} rx={300} ry={260} fill="#FFD9A0" opacity={0.14} />
      </g>
    );
  if (name === "stairs")
    return (
      <g>
        <rect width={1080} height={1920} fill="#343A52" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={120 + i * 46} y={1420 - i * 130} width={840 - i * 92} height={130} fill={i % 2 ? "#4A5068" : "#3E445B"} {...S} />
        ))}
        <rect x={470} y={110} width={140} height={200} fill="#171A28" {...S} />
        <rect x={478} y={292} width={124} height={14} fill="#FFD79A" />
        <path d="M 90 1500 L 500 330 M 990 1500 L 580 330" stroke="#22190F" strokeWidth={30} />
      </g>
    );
  if (name === "bedroom")
    return (
      <g>
        <rect width={1080} height={1920} fill="#39455F" />
        <Window x={520} y={140} w={470} h={720} t={t} time={time} />
        <rect x={70} y={330} width={260} height={330} fill="#566079" {...S} />
        <path d="M 100 620 l 70 -120 l 50 70 l 40 -50 l 40 100 Z" fill="#323C57" />
        <rect y={1250} width={1080} height={670} fill="#222A40" />
        <rect x={-30} y={1150} width={1140} height={300} rx={60} fill="#506584" {...S} />
      </g>
    );
  if (name === "hall")
    return (
      <g>
        <rect width={1080} height={1920} fill="#7C8598" />
        <path d="M 0 0 L 360 560 H 720 L 1080 0 Z" fill="#98A0B1" {...S} />
        <path d="M 0 1920 L 360 1150 H 720 L 1080 1920 Z" fill="#343B4F" {...S} />
        <path d="M 0 0 L 360 560 V 1150 L 0 1920 Z" fill="#5C657B" {...S} />
        <path d="M 1080 0 L 720 560 V 1150 L 1080 1920 Z" fill="#525B72" {...S} />
        <rect x={360} y={560} width={360} height={590} fill="#6A7389" {...S} />
        <rect x={455} y={690} width={170} height={460} fill="#414A62" {...S} />
        <path d="M 70 380 L 230 590 V 1400 L 70 1700 Z M 1010 380 L 850 590 V 1400 L 1010 1700 Z" fill="#2B3452" {...S} />
        <path d="M 400 120 h 280 l -40 90 h -200 Z M 470 330 h 140 l -20 50 h -100 Z" fill="#EAF0FF" opacity={0.85} />
      </g>
    );
  if (name === "door")
    return (
      <g>
        <rect width={1080} height={1920} fill={time === "morning" ? "#D8C3A8" : "#4A536B"} />
        <rect x={190} y={190} width={700} height={1560} fill="#222A42" {...S} />
        {/* the dark room behind, then the door on its left hinge */}
        <rect x={235} y={235} width={610} height={1515} fill="#05060C" />
        <rect x={235} y={1500} width={610} height={250} fill="#E7B25F" opacity={0.16 * open} />
        <g transform={`translate(235 0) scale(${1 - 0.72 * open} 1) translate(-235 0)`}>
          <rect x={235} y={235} width={610} height={1515} fill="#303A58" {...S} />
          <rect x={300} y={330} width={480} height={520} fill="none" {...S} />
          <rect x={300} y={950} width={480} height={650} fill="none" {...S} />
          <circle cx={540} cy={520} r={24} fill="#D9B36A" {...S} />
          <circle cx={780} cy={1010} r={36} fill="#D9B36A" {...S} />
        </g>
        <rect x={235} y={1735} width={610} height={16} fill="#FFD79A" opacity={0.8} />
        <rect y={1750} width={1080} height={170} fill={time === "morning" ? "#6E5646" : "#1B2135"} />
        {time === "morning" ? <path d="M 1080 120 L 1080 620 L 0 1750 L 0 1150 Z" fill="#FFE9B0" opacity={0.4} /> : null}
      </g>
    );
  if (name === "office")
    return (
      <g>
        <rect width={1080} height={1920} fill="#2C3553" />
        <Window x={90} y={180} w={900} h={620} t={t} city />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={80} y={180 + i * 52} width={920} height={20} fill="#131A30" opacity={0.75} />
        ))}
        <rect x={60} y={920} width={240} height={180} rx={14} fill="#10162A" {...S} />
        <path d="M 90 1060 l 40 -60 l 40 30 l 70 -80" stroke="#6FE3B0" strokeWidth={8} fill="none" />
        <circle cx={900} cy={960} r={22} fill="#E2574C" opacity={0.5 + 0.5 * Math.sin(t * 6)} />
        <rect y={1180} width={1080} height={740} fill="#1D2137" {...S} />
      </g>
    );
  if (name === "building")
    return (
      <g>
        <rect width={1080} height={1920} fill="#10162C" />
        <rect x={90} y={160} width={900} height={1760} fill="#1F2945" {...S} />
        {Array.from({ length: 28 }, (_, i) => {
          const lit = i === 9;
          return <rect key={i} x={160 + (i % 4) * 205} y={250 + Math.floor(i / 4) * 230} width={135} height={165} fill={lit ? "#FFD287" : "#131A31"} {...S} />;
        })}
        <Rain t={t} />
      </g>
    );
  if (name === "street")
    return (
      <g>
        <rect width={1080} height={1920} fill="#1B2440" />
        <City y={160} h={900} />
        <rect y={1060} width={1080} height={860} fill="#151B2E" />
        <path d="M 870 330 v 900" stroke={INK} strokeWidth={26} />
        <circle cx={870} cy={340} r={150} fill="#FFD287" opacity={0.18} />
        <circle cx={870} cy={340} r={44} fill="#FFE2AC" {...S} />
        <Rain t={t} o={0.45} />
      </g>
    );
  if (name === "pier")
    return (
      <g>
        <rect width={1080} height={1920} fill="#16203B" />
        <circle cx={820} cy={300} r={90} fill="#D9E2F5" opacity={0.85} />
        <City y={560} h={380} />
        <rect y={940} width={1080} height={980} fill="#0D1730" />
        {Array.from({ length: 26 }, (_, i) => (
          <rect key={i} x={rnd(i, 1000) + Math.sin(t * 1.4 + i) * 20} y={980 + i * 30} width={90} height={7} rx={3} fill="#4E6799" opacity={0.6} />
        ))}
        <g transform={`translate(${-60 + t * 3 % 120} 0)`}>
          <path d="M 190 940 h 640 l -70 110 h -500 Z" fill="#272F49" {...S} />
          <rect x={320} y={830} width={330} height={110} fill="#38415F" {...S} />
          {[360, 440, 520, 600].map((x) => (
            <rect key={x} x={x - 20} y={860} width={40} height={36} fill="#FFD287" />
          ))}
        </g>
        <path d="M 0 1420 H 1080 M 120 1420 v 500 M 960 1420 v 500" stroke="#05080F" strokeWidth={60} />
        <Rain t={t} />
      </g>
    );
  if (name === "memorial")
    return (
      <g>
        <rect width={1080} height={1920} fill="#B9A88C" />
        <rect x={150} y={170} width={780} height={1100} fill="#E9DCC0" {...S} />
        <path d="M 540 170 v 1100 M 150 620 h 780" stroke="#A8977A" strokeWidth={16} />
        <rect y={1270} width={1080} height={650} fill="#6E5B48" {...S} />
        {[150, 260, 830, 930].map((x, i) => (
          <g key={x} transform={`translate(${x} ${1190 - (i % 2) * 60})`}>
            <path d="M 0 0 v 200" stroke="#3E5A3A" strokeWidth={12} />
            <circle r={52} fill="#F7F1E6" {...S} />
            <circle r={15} fill="#D9B36A" />
          </g>
        ))}
      </g>
    );
  // New locations. Each has its own colours and furniture, and its light follows the time of day.
  const lamp = time === "night" || time === "evening";
  const wash = time === "night" ? { fill: "#0B1030", o: 0.5 } : time === "evening" ? { fill: "#7A3A20", o: 0.22 } : { fill: "#FFF2CC", o: 0.06 };
  const light = <rect width={1080} height={1920} fill={wash.fill} opacity={wash.o} />;
  const glow = (cx: number, cy: number, r: number) =>
    lamp ? [1, 0.66, 0.36].map((k) => <circle key={k} cx={cx} cy={cy} r={r * k} fill="#FFD08A" opacity={0.12} />) : null;
  const shaft = (d: string) => (time === "morning" || time === "day" ? <path d={d} fill="#FFE9B0" opacity={0.32} /> : null);
  if (name === "eliseroom")
    // Elise's room: plum wallpaper with stripes, a round mirror, a dresser and an iron bed
    return (
      <g>
        <rect width={1080} height={1920} fill="#8E6478" />
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={i * 120 + 30} width={28} height={1150} fill="#A07A8C" />
        ))}
        <Window x={90} y={230} w={350} h={480} t={t} time={time} />
        <path d="M 70 200 q 90 280 -10 540 h -60 v -540 Z M 460 200 q -90 280 10 540 h 60 v -540 Z" fill="#D8B9A0" {...S} />
        <circle cx={820} cy={470} r={170} fill="#B9CBD8" {...S} />
        <path d="M 730 400 l 80 -70 M 750 470 l 130 -120" stroke="#FFFFFF" strokeWidth={14} opacity={0.6} />
        <rect x={660} y={760} width={330} height={400} fill="#6B4536" {...S} />
        <path d="M 660 890 h 330 M 660 1020 h 330" stroke={INK} strokeWidth={8} />
        <rect y={1150} width={1080} height={770} fill="#5B3F38" />
        <path d="M -20 930 v 560 M 120 990 v 400 M -20 1010 h 140" stroke="#2A2224" strokeWidth={26} fill="none" />
        <rect x={-40} y={1230} width={1160} height={330} rx={50} fill="#D9A0A8" {...S} />
        <rect x={50} y={1180} width={330} height={150} rx={60} fill="#F1E8E0" {...S} />
        {light}
        {shaft("M 90 230 H 440 L 900 1920 H 420 Z")}
        {glow(910, 700, 330)}
        <path d="M 870 700 h 80 l 30 -90 h -140 Z M 910 700 v 60" fill="#FFE2AC" {...S} />
      </g>
    );
  if (name === "fronthall")
    // downstairs: green walls, the front door, the staircase going up and the cellar door under it
    return (
      <g>
        <rect width={1080} height={1920} fill="#5E7466" />
        <rect y={880} width={1080} height={300} fill="#6B4C3A" {...S} />
        <rect x={60} y={330} width={300} height={850} fill="#7A3F35" {...S} />
        <rect x={100} y={380} width={220} height={190} fill={time === "night" ? "#1D2746" : SKY[time][1]} {...S} />
        <circle cx={310} cy={800} r={20} fill="#D9B36A" {...S} />
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={440 + i * 80} y={760 - i * 100} width={700} height={100} fill={i % 2 ? "#8A6248" : "#795440"} {...S} />
        ))}
        <path d="M 450 640 L 1100 -170" stroke="#2E2018" strokeWidth={28} />
        <rect x={650} y={860} width={300} height={320} fill="#05060C" />
        <g transform={`translate(650 0) scale(${1 - 0.75 * open} 1) translate(-650 0)`}>
          <rect x={650} y={860} width={300} height={320} fill="#3F3027" {...S} />
          <path d="M 750 860 v 320 M 850 860 v 320" stroke={INK} strokeWidth={6} />
          <circle cx={910} cy={1030} r={18} fill="#8B8078" {...S} />
        </g>
        <rect y={1180} width={1080} height={740} fill="#4A362C" />
        <path d="M 250 1190 H 690 L 880 1920 H 40 Z" fill="#8E3B42" {...S} />
        {light}
        {shaft("M 100 380 H 320 L 760 1920 H 250 Z")}
        {glow(520, 250, 420)}
        <path d="M 520 0 v 180 l -70 80 h 140 l -70 -80" fill="#FFE2AC" {...S} />
      </g>
    );
  if (name === "shed")
    // the garden shed: bare planks, shelves of tools and a lantern
    return (
      <g>
        <rect width={1080} height={1920} fill="#8A6A45" />
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M ${i * 120} 0 V 1150`} stroke="#4E3A26" strokeWidth={9} />
        ))}
        <Window x={720} y={300} w={270} h={300} t={t} time={time} />
        <rect x={60} y={430} width={560} height={40} fill="#5C4430" {...S} />
        <rect x={100} y={330} width={100} height={100} fill="#8E3B32" {...S} />
        <rect x={240} y={300} width={80} height={130} fill="#6E7F8C" {...S} />
        <circle cx={460} cy={370} r={60} fill="none" stroke="#C9A36A" strokeWidth={26} />
        <path d="M 130 560 v 420 M 80 980 h 100 v 90 h -100 Z M 300 560 v 430 M 250 560 h 100 M 470 560 l 60 430" stroke="#2F333B" strokeWidth={22} fill="none" />
        <rect y={1150} width={1080} height={90} fill="#6B5034" {...S} />
        <rect y={1240} width={1080} height={680} fill="#3B2C1E" />
        {light}
        {shaft("M 720 300 H 990 L 620 1920 H 160 Z")}
        {glow(640, 800, 330)}
        <path d="M 640 0 V 730 M 595 730 h 90 v 120 h -90 Z" stroke={INK} strokeWidth={9} fill="#FFD287" />
      </g>
    );
  if (name === "cellardoor")
    // the front hall close up on the cellar door under the stairs; `open` swings it
    return (
      <g>
        <rect width={1080} height={1920} fill="#5E7466" />
        <path d="M 0 0 H 1080 V 90 L 0 620 Z" fill="#795440" {...S} />
        <path d="M 0 620 L 1080 90" stroke="#2E2018" strokeWidth={44} />
        <rect x={240} y={440} width={620} height={1110} fill="#2E2018" {...S} />
        <rect x={275} y={475} width={550} height={1075} fill="#05060C" />
        <g transform={`translate(275 0) scale(${1 - 0.82 * open} 1) translate(-275 0)`}>
          <rect x={275} y={475} width={550} height={1075} fill="#6B4A36" {...S} />
          {[385, 495, 605, 715].map((x) => (
            <path key={x} d={`M ${x} 475 v 1075`} stroke="#3F2B1E" strokeWidth={9} />
          ))}
          <path d="M 275 640 h 420 M 275 1330 h 420" stroke="#2F333B" strokeWidth={42} />
          <rect x={690} y={940} width={100} height={46} rx={10} fill="#9A9288" {...S} />
          <circle cx={740} cy={1050} r={30} fill="#9A9288" {...S} />
        </g>
        <rect y={1550} width={1080} height={370} fill="#4A362C" {...S} />
        {light}
        {glow(940, 330, 340)}
        <path d="M 900 300 h 80 l 30 90 h -140 Z" fill="#FFE2AC" {...S} />
      </g>
    );
  if (name === "cellarsteps")
    // stone steps going down into the dark, one bare bulb; the same at any hour
    return (
      <g>
        <rect width={1080} height={1920} fill="#2F3330" />
        {Array.from({ length: 24 }, (_, i) => (
          <rect key={i} x={(i % 4) * 280 - (Math.floor(i / 4) % 2) * 140} y={Math.floor(i / 4) * 170} width={270} height={160} fill="#3C413C" />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={120 + i * 42} y={900 + i * 105} width={840 - i * 84} height={105} fill={`rgb(${98 - i * 11},${102 - i * 11},${98 - i * 11})`} {...S} />
        ))}
        <rect x={456} y={1740} width={168} height={180} fill="#050605" />
        <path d="M 540 0 V 330" stroke={INK} strokeWidth={9} />
        {[1, 0.66, 0.36].map((k) => (
          <circle key={k} cx={540} cy={370} r={420 * k} fill="#FFD08A" opacity={0.1} />
        ))}
        <circle cx={540} cy={370} r={40} fill="#FFE9BE" {...S} />
      </g>
    );
  return <rect width={1080} height={1920} fill="#0A0D18" />;
};
