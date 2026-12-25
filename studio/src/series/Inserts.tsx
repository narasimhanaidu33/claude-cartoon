import React from "react";
import { INK } from "./Person";

// Full-frame cutaways: phone screens, clock, calendar, peephole, hand, end card. `tau` = seconds since the shot began.

export type Insert =
  | { kind: "lock"; time: string; from: string; note: string }
  | { kind: "voice"; from: string; time?: string }
  | { kind: "chat"; from: string; time: string; msgs: { mine?: boolean; text: string; at?: number }[]; typing?: boolean; status?: string }
  | { kind: "clock"; time: string }
  | { kind: "calendar"; month: string; ring: number; label: string }
  | { kind: "hand"; sleeve?: string; skin?: string; inner?: string } // match the owner's top and skin
  | { kind: "horns" }
  | { kind: "paper"; heading?: string; lines: string[]; write?: boolean; reply?: string[]; seven?: boolean }
  | { kind: "luggage" }
  | { kind: "bowl"; name: string }
  | { kind: "onekey"; gone?: boolean }
  | { kind: "cards"; shut?: boolean }
  | { kind: "torn" }
  | { kind: "envelope"; number: string; name?: string }
  | { kind: "musicbox" }
  | { kind: "padlock" }
  | { kind: "keys" }
  | { kind: "photo"; caption: string; adult?: boolean }
  | { kind: "family" }
  | { kind: "duo" } // an old photo: a man with his arm around a teenage boy
  | { kind: "night"; n: number; of?: number }
  | { kind: "end"; title: string; sub: string };

const FONT = "Montserrat, sans-serif";
const T: React.FC<React.SVGProps<SVGTextElement>> = ({ children, ...p }) => (
  <text textAnchor="middle" fontFamily={FONT} fontWeight={800} fill="#F4F6FF" {...p}>
    {children}
  </text>
);

const PhoneFrame: React.FC<{ time: string; children: React.ReactNode }> = ({ time, children }) => (
  <g>
    <rect x={120} y={70} width={840} height={1780} rx={100} fill="#0C1020" stroke="#4A557A" strokeWidth={10} />
    <rect x={430} y={100} width={220} height={60} rx={30} fill="#000" />
    <T x={230} y={145} fontSize={36}>
      {time}
    </T>
    {children}
  </g>
);

const Avatar: React.FC<{ y: number; r: number; name: string }> = ({ y, r, name }) => (
  <g>
    <circle cx={540} cy={y} r={r} fill="#7A3322" stroke="#B9C4E8" strokeWidth={7} />
    <T x={540} y={y + r * 0.36} fontSize={r}>
      {name[0]}
    </T>
  </g>
);

const pop = (tau: number, at: number) => Math.max(0, Math.min(1, (tau - at) / 0.14));

export const InsertView: React.FC<{ insert: Insert; tau: number }> = ({ insert: s, tau }) => {
  const table = <rect width={1080} height={1920} fill="#2E211E" />;
  if (s.kind === "paper")
    // a letter or the will; `write` reveals it line by line
    return (
      <g>
        {table}
        <g transform="rotate(-2 540 900)">
          <rect x={110} y={330} width={860} height={1000} rx={14} fill="#EFE7D2" stroke={INK} strokeWidth={10} />
          {s.heading ? (
            <T x={540} y={480} fontSize={58} fill="#2A2320">
              {s.heading}
            </T>
          ) : null}
          {s.lines.map((line, i) => (
            <T key={i} x={540} y={(s.heading ? 640 : 560) + i * 120} fontSize={54} fill="#2A2320" opacity={s.write ? pop(tau, i * 0.45) : 1}>
              {line}
            </T>
          ))}
          {(s.reply ?? []).map((line, i) => (
            <T key={`r${i}`} x={540} y={(s.heading ? 640 : 560) + (s.lines.length + 1 + i) * 120} fontSize={52} fill="#1F4A9E" opacity={pop(tau, 0.3 + i * 0.6)}>
              {line}
            </T>
          ))}
          {s.seven ? (
            <g fill="none" stroke="#1F4A9E" strokeWidth={20} strokeLinecap="round">
              <path d="M 340 700 H 480 L 390 880 M 372 790 L 470 778" />
              <T x={660} y={880} fontSize={130} fill="#1F4A9E" stroke="none">
                May
              </T>
            </g>
          ) : null}
        </g>
      </g>
    );
  if (s.kind === "envelope")
    return (
      <g>
        {table}
        <g transform={`rotate(-4 540 850) translate(0 ${(1 - pop(tau, 0)) * 50})`} stroke={INK} strokeWidth={12} strokeLinejoin="round">
          <rect x={120} y={500} width={840} height={600} rx={18} fill="#EBDDBB" />
          <path d="M 120 510 L 540 850 L 960 510" fill="none" />
          {s.name ? (
            <T x={540} y={680} fontSize={120} fill="#24365C" stroke="none">
              {s.name}
            </T>
          ) : null}
          {/* a hand-written number with a line through it */}
          <path d="M 470 880 H 610 L 520 1055" fill="none" stroke="#24365C" strokeWidth={26} strokeLinecap="round" />
          <path d="M 500 962 L 600 950" fill="none" stroke="#24365C" strokeWidth={22} strokeLinecap="round" />
        </g>
      </g>
    );
  if (s.kind === "musicbox")
    return (
      <g>
        <rect width={1080} height={1920} fill="#141829" />
        <ellipse cx={540} cy={900} rx={480} ry={520} fill="#FFD9A0" opacity={0.08} />
        <g stroke={INK} strokeWidth={12} strokeLinejoin="round">
          <path d="M 250 880 L 300 560 H 780 L 830 880 Z" fill="#5A3A2C" />
          <rect x={230} y={880} width={620} height={300} rx={24} fill="#7A4E36" />
          <circle cx={540} cy={1030} r={34} fill="#D9B36A" />
          <path d="M 850 1000 h 70 v -60" fill="none" stroke="#D9B36A" strokeWidth={22} transform={`rotate(${(tau * 90) % 24 - 12} 850 1000)`} />
          <g transform={`translate(540 800) scale(${Math.cos(tau * 3)} 1)`}>
            <path d="M -60 60 L 0 -100 L 60 60 Z" fill="#E6D2E8" />
            <circle cy={-130} r={36} fill="#E8BC98" />
          </g>
        </g>
        {[0, 1, 2].map((i) => {
          const k = (tau * 0.6 + i / 3) % 1;
          return (
            <g key={i} opacity={1 - k} transform={`translate(${260 + i * 270 + Math.sin(k * 6) * 40} ${600 - k * 360})`} fill="#F2C14E">
              <ellipse cx={0} cy={50} rx={28} ry={20} />
              <rect x={20} y={-50} width={10} height={100} />
              <path d="M 30 -50 q 40 10 36 50 q -12 -26 -36 -26 Z" />
            </g>
          );
        })}
      </g>
    );
  if (s.kind === "padlock") {
    const drop = pop(tau, 0.35);
    return (
      <g>
        <rect width={1080} height={1920} fill="#1B2033" />
        <g stroke="#0A0C14" strokeWidth={60}>
          <path d="M 250 0 V 1920 M 540 0 V 1920 M 830 0 V 1920" />
        </g>
        <g stroke={INK} strokeWidth={14} strokeLinejoin="round">
          <path d="M 420 820 v -150 a 120 130 0 0 1 240 0 v 150" fill="none" stroke="#9AA3B8" strokeWidth={50} transform={`translate(0 ${(1 - drop) * -90})`} />
          <rect x={330} y={800} width={420} height={360} rx={50} fill="#C79A4B" />
          <circle cx={540} cy={950} r={46} fill="#2A2016" />
          <path d="M 540 960 v 100" stroke="#2A2016" strokeWidth={34} />
        </g>
      </g>
    );
  }
  if (s.kind === "keys")
    return (
      <g>
        <rect width={1080} height={1920} fill="#1B2033" />
        <g transform={`rotate(${Math.sin(tau * 5) * 7} 540 500)`} stroke={INK} strokeWidth={12} strokeLinejoin="round">
          <circle cx={540} cy={620} r={150} fill="none" stroke="#B9A06A" strokeWidth={40} />
          {[-34, 0, 34].map((a, i) => (
            <g key={a} transform={`rotate(${a} 540 620)`} fill={i === 1 ? "#D9B36A" : "#A8A8B4"}>
              <circle cx={540} cy={820} r={66} />
              <path d="M 515 870 h 50 v 290 h 60 v 40 h -60 v 40 h 46 v 40 h -96 Z" />
            </g>
          ))}
        </g>
      </g>
    );
  if (s.kind === "duo")
    return (
      <g>
        <rect width={1080} height={1920} fill="#2A1F1C" />
        <g transform="rotate(-3 540 850)" stroke={INK} strokeWidth={14} strokeLinejoin="round">
          <rect x={110} y={420} width={860} height={820} fill="#EFE7D2" />
          <rect x={160} y={470} width={760} height={640} fill="#C9A77A" />
          <rect x={160} y={930} width={760} height={180} fill="#8C7048" stroke="none" />
          {/* the father: taller, greying, with a moustache */}
          <path d="M 250 1110 q 0 -270 150 -290 q 190 10 190 290 Z" fill="#3E4A5E" />
          <circle cx={405} cy={710} r={105} fill="#D9A47E" />
          <path d="M 300 700 q 0 -130 110 -125 q 110 5 105 125 q -50 -75 -215 0 Z" fill="#8D8680" />
          <path d="M 355 755 q 50 -28 100 0" fill="none" />
          {/* the boy, with Theo's curls */}
          <path d="M 540 1110 q 0 -200 125 -215 q 135 10 135 215 Z" fill="#B5452F" />
          <circle cx={668} cy={808} r={82} fill="#D9A47E" />
          {[[600, 750], [640, 722], [690, 722], [732, 752], [592, 800], [746, 800]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={34} fill="#2B1B14" />
          ))}
          <path d="M 500 900 q 110 -60 270 70" fill="none" stroke="#3E4A5E" strokeWidth={46} strokeLinecap="round" />
          <g fill={INK} stroke="none">
            {[[372, 705], [440, 705], [642, 808], [696, 808]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r={11} />
            ))}
          </g>
          <path d="M 375 785 q 30 22 60 0 M 645 848 q 24 20 48 0" fill="none" strokeWidth={9} />
        </g>
      </g>
    );
  if (s.kind === "photo")
    // a framed picture of a small boy, face hidden in shadow
    return (
      <g>
        {table}
        <g transform="rotate(3 540 850)" stroke={INK} strokeWidth={14} strokeLinejoin="round">
          <rect x={210} y={360} width={660} height={900} fill="#EFE7D2" />
          <rect x={260} y={410} width={560} height={660} fill="#8FA9B8" />
          <rect x={260} y={900} width={560} height={170} fill="#5F7A4E" stroke="none" />
          <g fill="#2B2F3E" stroke="none">
            {s.adult ? (
              <g>
                <circle cx={540} cy={640} r={100} />
                <path d="M 505 730 h 70 v 60 q 170 20 190 120 v 160 h -450 v -160 q 20 -100 190 -120 Z" />
              </g>
            ) : (
              <g>
                <circle cx={540} cy={690} r={95} />
                <path d="M 420 1070 q 0 -270 120 -270 q 120 0 120 270 Z" />
              </g>
            )}
          </g>
          <T x={540} y={1180} fontSize={56} fill="#2A2320" stroke="none">
            {s.caption}
          </T>
        </g>
      </g>
    );
  if (s.kind === "family") {
    const Box = ({ x, y, w, name, note, at, gone }: { x: number; y: number; w: number; name: string; note: string; at: number; gone?: boolean }) => (
      <g opacity={pop(tau, at)}>
        <rect x={x - w / 2} y={y} width={w} height={150} rx={24} fill="#1F2742" stroke={gone ? "#E2483C" : "#B9C4E8"} strokeWidth={7} strokeDasharray={gone ? "18 12" : undefined} />
        <T x={x} y={y + 70} fontSize={52} fill="#F2C14E">
          {name}
        </T>
        <T x={x} y={y + 120} fontSize={30}>
          {note}
        </T>
      </g>
    );
    return (
      <g>
        <rect width={1080} height={1920} fill="#10142A" />
        <T x={540} y={330} fontSize={64}>
          THE FAMILY
        </T>
        <path d="M 500 535 H 580 M 540 535 V 760 M 165 760 H 915 M 165 760 V 820 M 415 760 V 820 M 665 760 V 820 M 915 760 V 820" fill="none" stroke="#6E7AA8" strokeWidth={8} />
        <Box x={290} y={460} w={420} name="DAD" note="died 9 days ago" at={0} />
        <Box x={790} y={460} w={420} name="HELEN" note="Mum" at={0.15} />
        <Box x={165} y={820} w={230} name="CLARA" note="eldest" at={0.3} />
        <Box x={415} y={820} w={230} name="JONAH" note="middle" at={0.45} />
        <Box x={665} y={820} w={230} name="ELISE" note="youngest" at={0.6} />
        <Box x={915} y={820} w={230} name="SAM" note="missing" at={0.75} gone />
      </g>
    );
  }
  if (s.kind === "night")
    return (
      <g>
        <rect width={1080} height={1920} fill="#07080F" />
        <g opacity={pop(tau, 0)}>
          <T x={540} y={840} fontSize={170} fill="#F2C14E">
            NIGHT {s.n}
          </T>
          <T x={540} y={960} fontSize={60}>
            of {s.of ?? 7}
          </T>
          {Array.from({ length: s.of ?? 7 }, (_, i) => (
            <circle key={i} cx={540 + (i - ((s.of ?? 7) - 1) / 2) * 100} cy={1080} r={28} fill={i < s.n ? "#F2C14E" : "none"} stroke="#F2C14E" strokeWidth={7} />
          ))}
        </g>
      </g>
    );
  if (s.kind === "luggage")
    return (
      <g stroke={INK} strokeWidth={14} strokeLinejoin="round">
        <rect width={1080} height={1920} fill="#242C4A" stroke="none" />
        <rect y={1180} width={1080} height={740} fill="#151B28" stroke="none" />
        <rect x={130} y={820} width={400} height={400} rx={40} fill="#7A4E36" />
        <path d="M 250 820 v -70 h 160 v 70 M 130 960 h 400" fill="none" />
        <path d="M 590 900 h 370 l -30 270 q -20 60 -90 60 h -130 q -70 0 -90 -60 Z" fill="#B5452F" />
        <rect x={570} y={860} width={410} height={50} rx={20} fill="#8E3524" />
        <circle cx={775} cy={840} r={28} fill="#8E3524" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${680 + i * 95} 780 q -40 -60 0 -120 q 40 -60 0 -120`} fill="none" stroke="#D7DCEB" opacity={0.55 + 0.25 * Math.sin(tau * 3 + i)} />
        ))}
      </g>
    );
  if (s.kind === "bowl")
    return (
      <g>
        {table}
        <g stroke={INK} strokeWidth={14} strokeLinejoin="round">
          <ellipse cx={540} cy={860} rx={350} ry={110} fill="#D9DEEA" />
          <ellipse cx={540} cy={860} rx={280} ry={74} fill="#9B5A2E" />
          <path d="M 190 860 q 40 330 350 330 q 310 0 350 -330 q -90 110 -350 110 q -260 0 -350 -110 Z" fill="#C3C9DA" />
          <rect x={370} y={520} width={340} height={130} rx={16} fill="#EFE7D2" />
          <T x={540} y={610} fontSize={72} fill="#2A2320" stroke="none">
            {s.name}
          </T>
        </g>
      </g>
    );
  if (s.kind === "onekey")
    return (
      <g stroke={INK} strokeWidth={14} strokeLinejoin="round">
        <rect width={1080} height={1920} fill="#2B3452" stroke="none" />
        <path d="M 90 520 Q 540 610 990 520 Q 920 880 990 1240 Q 540 1150 90 1240 Q 160 880 90 520 Z" fill="#E4E8F2" />
        <path d="M 210 640 q 90 40 150 30 M 870 1120 q -90 -40 -160 -30" fill="none" stroke="#B7BED0" strokeWidth={10} />
        <g transform="rotate(-35 540 860)" fill="#E3B95E" display={s.gone ? "none" : undefined}>
          <circle cx={380} cy={860} r={105} />
          <circle cx={380} cy={860} r={40} fill="#E4E8F2" />
          <path d="M 480 830 H 790 V 960 H 740 V 915 H 700 V 955 H 645 V 890 H 480 Z" />
        </g>
        <path d={`M 700 620 l 24 60 l 60 24 l -60 24 l -24 60 l -24 -60 l -60 -24 l 60 -24 Z`} fill="#fff" opacity={s.gone ? 0 : 0.5 + 0.5 * Math.sin(tau * 6)} stroke="none" />
        {s.gone ? <ellipse cx={540} cy={860} rx={250} ry={90} fill="#C9CFDE" stroke="none" transform="rotate(-35 540 860)" /> : null}
      </g>
    );
  if (s.kind === "cards") {
    const ages = [7, 8, 9, 14, 19, 24];
    return (
      <g stroke={INK} strokeWidth={12} strokeLinejoin="round">
        <rect width={1080} height={1920} fill="#2B3452" stroke="none" />
        <rect x={150} y={1050} width={780} height={330} rx={24} fill="#7A5A3C" />
        {s.shut ? <rect x={130} y={990} width={820} height={90} rx={20} fill="#8A6844" /> : null}
        {(s.shut ? [] : ages).map((age, i) => (
          <g key={age} opacity={pop(tau, i * 0.45)} transform={`rotate(${(i - 2.5) * 9} 540 1250)`}>
            <rect x={380} y={520 + (i % 2) * 40} width={320} height={480} rx={20} fill={["#E8C9C9", "#CFE0C8", "#C9D4EC", "#EFE0B0", "#DCCBE8", "#EFE7D2"][i]} />
            <T x={540} y={700 + (i % 2) * 40} fontSize={120} fill="#2A2320" stroke="none">
              {age}
            </T>
          </g>
        ))}
        <rect x={150} y={1090} width={780} height={290} rx={24} fill="#946D48" />
      </g>
    );
  }
  if (s.kind === "torn")
    // the birthday card's own envelope, ripped along the top
    return (
      <g>
        {table}
        <g transform="rotate(5 540 850)" stroke={INK} strokeWidth={12} strokeLinejoin="round">
          <path d="M 120 540 L 220 500 L 300 570 L 400 490 L 470 580 L 590 510 L 660 590 L 780 500 L 860 560 L 960 520 V 1100 H 120 Z" fill="#CFE0C8" />
          <path d="M 120 1100 L 540 800 L 960 1100" fill="none" />
          <T x={540} y={990} fontSize={90} fill="#24365C" stroke="none">
            Sam
          </T>
        </g>
      </g>
    );
  if (s.kind === "lock")
    return (
      <PhoneFrame time={s.time}>
        <T x={540} y={450} fontSize={230}>
          {s.time}
        </T>
        <g transform={`translate(0 ${(1 - pop(tau, 0.25)) * 60})`} opacity={pop(tau, 0.25)}>
          <rect x={170} y={640} width={740} height={220} rx={44} fill="#2A324D" />
          <circle cx={280} cy={750} r={62} fill="#7A3322" />
          <T x={280} y={772} fontSize={64}>
            {s.from[0]}
          </T>
          <T x={380} y={735} fontSize={54} textAnchor="start">
            {s.from}
          </T>
          <T x={380} y={805} fontSize={40} textAnchor="start" fill="#AEB8DA">
            {s.note}
          </T>
        </g>
      </PhoneFrame>
    );
  if (s.kind === "voice")
    return (
      <PhoneFrame time={s.time ?? "2:14"}>
        <Avatar y={420} r={130} name={s.from} />
        <T x={540} y={650} fontSize={66}>
          {s.from}
        </T>
        {Array.from({ length: 34 }, (_, i) => {
          const h = 24 + Math.abs(Math.sin(i * 1.7 + tau * 9) * Math.sin(i * 0.53 + tau * 3)) * 230;
          return <rect key={i} x={190 + i * 21} y={900 - h / 2} width={12} height={h} rx={6} fill={i / 34 < (tau % 3) / 3 ? "#F2C14E" : "#8E9AC4"} />;
        })}
        <T x={540} y={1110} fontSize={40} fill="#AEB8DA">
          voice message
        </T>
      </PhoneFrame>
    );
  if (s.kind === "chat") {
    let y = 470;
    return (
      <PhoneFrame time={s.time}>
        <Avatar y={250} r={66} name={s.from} />
        <T x={540} y={370} fontSize={42}>
          {s.from}
        </T>
        <path d="M 130 410 H 950" stroke="#39426A" strokeWidth={4} />
        {s.msgs.map((m, i) => {
          const o = m.at === undefined ? 1 : pop(tau, m.at);
          const w = Math.min(700, 90 + m.text.length * 34);
          const x = m.mine ? 910 - w : 170;
          const top = y;
          y += 150;
          return (
            <g key={i} opacity={o} transform={`translate(0 ${(1 - o) * 40})`}>
              <rect x={x} y={top} width={w} height={116} rx={46} fill={m.mine ? "#3C66C4" : "#2A324D"} />
              <T x={x + w / 2} y={top + 76} fontSize={52}>
                {m.text}
              </T>
            </g>
          );
        })}
        {s.status ? (
          <T x={900} y={y + 20} fontSize={38} textAnchor="end" fill="#AEB8DA">
            {s.status}
          </T>
        ) : null}
        {s.typing ? (
          <g>
            <rect x={170} y={y + 50} width={230} height={116} rx={46} fill="#2A324D" />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={230 + i * 55} cy={y + 108 - Math.max(0, Math.sin(tau * 9 - i)) * 18} r={17} fill="#AEB8DA" />
            ))}
          </g>
        ) : null}
      </PhoneFrame>
    );
  }
  if (s.kind === "clock")
    return (
      <g>
        <rect width={1080} height={1920} fill="#0B0F1E" />
        <rect x={130} y={620} width={820} height={420} rx={50} fill="#151A2C" stroke={INK} strokeWidth={12} />
        <T x={540} y={920} fontSize={260} fill="#FF5A4E">
          {s.time}
        </T>
      </g>
    );
  if (s.kind === "calendar")
    return (
      <g>
        <rect width={1080} height={1920} fill="#1B2138" />
        <rect x={90} y={330} width={900} height={950} rx={24} fill="#EFE7D5" stroke={INK} strokeWidth={12} />
        <rect x={90} y={330} width={900} height={170} rx={24} fill="#B23A38" stroke={INK} strokeWidth={12} />
        <T x={540} y={447} fontSize={92}>
          {s.month}
        </T>
        {Array.from({ length: 31 }, (_, i) => (
          <T key={i} x={160 + (i % 7) * 126} y={610 + Math.floor(i / 7) * 120} fontSize={48} fill="#3A3440">
            {i + 1}
          </T>
        ))}
        <ellipse cx={160 + ((s.ring - 1) % 7) * 126} cy={594 + Math.floor((s.ring - 1) / 7) * 120} rx={60} ry={55} fill="none" stroke="#B23A38" strokeWidth={12} strokeDasharray={380} strokeDashoffset={380 * (1 - pop(tau * 0.35, 0.05))} />
        <T x={540} y={1215} fontSize={52} fill="#B23A38">
          {s.label}
        </T>
      </g>
    );
  if (s.kind === "hand")
    return (
      <g>
        {/* the owner's own top behind the hand: jacket, inner shirt and lapels */}
        <rect width={1080} height={1920} fill={s.sleeve ?? "#46587A"} />
        <rect width={1080} height={1920} fill="#000" opacity={0.22} />
        <g stroke={INK} strokeWidth={14} strokeLinejoin="round">
          <path d="M 300 0 L 540 760 L 780 0 Z" fill={s.inner ?? "#E8E2D4"} />
          <path d="M 300 0 L 540 760 L 470 1920 M 780 0 L 540 760" fill="none" />
        </g>
        <g transform={`translate(${Math.sin(tau * 38) * 6} ${Math.cos(tau * 31) * 5})`} stroke={INK} strokeWidth={16} fill={s.skin ?? "#D9A87E"} strokeLinejoin="round">
          <path d="M -40 1500 L 330 1060 L 500 1180 L 120 1700 Z" fill={s.sleeve ?? "#48607A"} />
          <path d="M 320 1070 Q 380 870 520 800 L 640 590 Q 690 540 716 600 L 650 800 L 800 640 Q 858 608 866 670 L 730 868 L 866 775 Q 918 760 912 818 L 770 970 L 870 925 Q 920 930 896 980 Q 760 1140 640 1190 Q 520 1250 480 1190 Z" />
        </g>
      </g>
    );
  if (s.kind === "horns")
    return (
      <g>
        <rect width={1080} height={1920} fill="#111933" />
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={pop(tau, i * 0.45)}>
            {[0, 1, 2].map((r) => (
              <path key={r} d={`M ${250 + i * 250 - 60 - r * 30} ${760 - r * 90} Q ${250 + i * 250} ${650 - r * 120} ${250 + i * 250 + 60 + r * 30} ${760 - r * 90}`} fill="none" stroke="#F2C14E" strokeWidth={16} strokeLinecap="round" opacity={1 - r * 0.28} />
            ))}
            <circle cx={250 + i * 250} cy={830} r={40} fill="#F2C14E" />
          </g>
        ))}
        <path d="M 190 1060 h 700 l -90 130 h -520 Z" fill="#2B3452" stroke={INK} strokeWidth={10} />
      </g>
    );
  return (
    <g>
      <rect width={1080} height={1920} fill="#07080F" />
      <T x={540} y={860} fontSize={150} fill="#F2C14E">
        {s.title}
      </T>
      <T x={540} y={1000} fontSize={52}>
        {s.sub}
      </T>
    </g>
  );
};
