import React, { useEffect, useState } from "react";
import { AbsoluteFill, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import "@fontsource/montserrat/800.css";
import { Captions, Word } from "./Captions";
import { InsertView, Insert } from "./Inserts";
import { INK, Look, MOODS, Mood, Person, Pose, Prop, Speech, mixFace } from "./Person";
import { GateBars, Set, SetName, Time } from "./Sets";

export type Size = "ecu" | "close" | "medium" | "full";
export type Cast = { who: string; x?: number; mood?: Mood; then?: Mood; pose?: Pose; gaze?: number; tears?: boolean; wet?: boolean;
  // movement; `at` is the part of the shot it happens in, 0..1
  behind?: boolean; // stands beyond the gate bars
  at?: [number, number];
  from?: number; // starts at this x and moves to `x`
  walk?: boolean; // legs swing while moving
  grow?: [number, number]; // size change: coming closer or going away
  lift?: [number, number]; // height change: standing up, sitting down
  bend?: number; // dips down this far and comes back
  lookTo?: number; // the eyes move to here
  laugh?: boolean; // shoulders shake until `at` ends, then the face falls
  reach?: { from?: [number, number]; to: [number, number]; left?: boolean; wave?: number; stir?: boolean }[];
  prop?: Prop;
};
export type Shot = {
  on: string; // the words in the narration that start this shot
  set?: SetName;
  size?: Size;
  cast?: Cast[];
  insert?: Insert;
  move?: "push" | "pull" | "pan" | "shake" | "still";
  grade?: "night" | "cold" | "danger" | "warm";
  peephole?: boolean;
  window?: boolean; // seen through a window pane
  time?: Time; // the sky and the light
  open?: [number, number]; // how far the door or gate is open, start and end
  items?: { at?: [number, number]; front?: boolean; kind: "envelope" | "bike" | "suitcase" | "stove" | "blanket"; x: number; y: number; to?: number; until?: number }[]; // loose things in the scene
  label?: [string, string]; // name and relationship, shown at the top
  sfx?: "buzz" | "knock" | "horns" | "boom" | "heart" | "whoosh" | "musicbox";
};
export type EpisodeData = {
  part: number;
  parts: number;
  watermark?: string | null;
  cast: Record<string, { name: string; look: Look }>;
  words: Word[];
  env: number[]; // loudness of the voice, one value per frame, 0..1
  shots: Shot[];
};
export type EpisodeProps = { folder: string; data: EpisodeData | null };

const Item: React.FC<{ kind: "envelope" | "bike" | "suitcase" | "stove" | "blanket"; tau: number }> = ({ kind, tau }) =>
  kind === "blanket" ? (
    // drawn in front of someone to put them in bed
    <g stroke={INK} strokeWidth={10} strokeLinejoin="round">
      <rect x={-600} y={0} width={1200} height={700} rx={60} fill="#D9A0A8" />
      <path d="M -590 90 h 1180" fill="none" />
    </g>
  ) : kind === "stove" ? (
    // a pot on the table, the spoon going round with the cook's hand (see `stir`)
    <g stroke={INK} strokeWidth={9} strokeLinejoin="round">
      <path d={`M ${Math.cos(tau * 5) * 45} ${-170 + Math.sin(tau * 5) * 14} L 0 40`} strokeWidth={26} strokeLinecap="round" />
      <path d="M -150 -20 h 300 l -25 170 q -125 40 -250 0 Z" fill="#8E3B32" />
      <ellipse cx={0} cy={-20} rx={160} ry={30} fill="#B5651D" />
      <rect x={-330} y={165} width={660} height={60} fill="#8C6A4A" />
      {[-60, 30, 90].map((x, i) => (
        <path key={x} d={`M ${x} -70 q 40 -50 0 -100 q -40 -50 0 -100`} fill="none" stroke="#FFFFFF" strokeWidth={12} opacity={0.3 + 0.25 * Math.sin(tau * 3 + i * 2)} />
      ))}
    </g>
  ) : kind === "bike" ? (
    <g fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={-130} cy={0} r={95} />
      <circle cx={130} cy={0} r={95} />
      <path d="M -130 0 L -40 -120 H 80 L 130 0 M -40 -120 L 10 0 L 80 -120 M -130 0 H 10 M 80 -120 L 70 -175 h 45 M -40 -120 L -55 -150 h -35" stroke="#C0392B" />
    </g>
  ) : kind === "suitcase" ? (
    <g stroke={INK} strokeWidth={9} strokeLinejoin="round">
      <path d="M -45 -90 v -40 h 90 v 40" fill="none" />
      <rect x={-105} y={-90} width={210} height={170} rx={22} fill="#A0673F" />
      <path d="M -105 -30 h 210" fill="none" />
    </g>
  ) : (
    <g stroke={INK} strokeWidth={8} strokeLinejoin="round">
      <rect x={-110} y={-70} width={220} height={140} rx={8} fill="#EBDDBB" />
      <path d="M -110 -66 L 0 14 L 110 -66" fill="none" />
    </g>
  );

// movement progress within a shot, eased; without `at` it is steady
const ease = (p: number, at?: [number, number]) => {
  if (!at) return p;
  const q = Math.max(0, Math.min(1, (p - at[0]) / (at[1] - at[0])));
  return q * q * (3 - 2 * q);
};

export const TAIL = 2.6; // seconds of end card after the last word

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9é' ]/g, "").split(/\s+/).filter(Boolean);

// Start time of every shot: its `on` phrase, searched forward from the previous shot.
export const shotTimes = (shots: Shot[], words: Word[]) => {
  const w = words.map((x) => norm(x.w).join(""));
  let from = 0;
  return shots.map((shot, n) => {
    const q = norm(shot.on);
    for (let i = from; i <= w.length - q.length; i++) {
      if (q.every((tok, k) => w[i + k] === tok)) {
        from = i + 1;
        return n === 0 ? 0 : Math.max(0, words[i].s - 0.08);
      }
    }
    throw new Error(`shot ${n + 1}: "${shot.on}" is not in the narration after the previous shot`);
  });
};

// scale and screen position of the head centre
const SIZES: Record<Size, { s: number; y: number }> = {
  ecu: { s: 2.2, y: 730 },
  close: { s: 1.6, y: 740 },
  medium: { s: 1.0, y: 700 },
  full: { s: 0.58, y: 760 },
};

const RIM = { night: "#7F9BD0", cold: "#9CC4FF", danger: "#E2483C", warm: "#FFC978" };

// Mouth shape while this character talks: opening from the voice's loudness, shape from the letter being said.
const speechAt = (data: EpisodeData, who: string, t: number): Speech | undefined => {
  const w = data.words.find((x) => x.who === who && t >= x.s && t < x.e);
  if (!w) return undefined;
  const letters = w.w.toLowerCase().replace(/[^a-z]/g, "") || "a";
  const c = letters[Math.min(letters.length - 1, Math.floor(((t - w.s) / (w.e - w.s)) * letters.length))];
  const loud = data.env[Math.floor(t * 30)] ?? 0;
  const shape = "mbp".includes(c) ? 0.05 : "ao".includes(c) ? 1 : "eiuy".includes(c) ? 0.7 : 0.45;
  return { open: Math.min(1, loud * 1.4) * shape, round: "ouw".includes(c) ? 0.8 : 0, teeth: "eifvszt".includes(c) };
};

// The owner finds drum-like hits tiring, so these are never played (reference/house-style.md).
const MUTED = ["boom", "heart", "knock"];

const View: React.FC<{ shot: Shot; t0: number; dur: number; data: EpisodeData }> = ({ shot, t0, dur, data }) => {
  const { fps } = useVideoConfig();
  const tau = useCurrentFrame() / fps;
  const t = t0 + tau;
  const p = Math.min(1, tau / dur);
  const size = shot.size ?? "close";
  const grade = shot.grade ?? "night";
  const move = shot.move ?? "push";
  const punch = 1 + 0.045 * Math.max(0, 1 - tau / 0.16);
  const zoom = punch * (move === "push" ? 1 + 0.09 * p : move === "pull" ? 1.1 - 0.09 * p : 1.03);
  const shake = move === "shake" ? 26 * Math.exp(-tau * 5) : 0;
  const dx = (move === "pan" ? 40 - 80 * p : 0) + Math.sin(tau * 70) * shake;
  const dy = Math.cos(tau * 57) * shake;
  const { s, y } = SIZES[size];
  const time = shot.time ?? "night";
  const lit = time === "day" || time === "morning";
  const open = shot.open ? shot.open[0] + (shot.open[1] - shot.open[0]) * Math.min(1, p * 1.5) : 0;
  const blurred = size === "ecu" || size === "close";
  const people = (shot.cast ?? []).map((c, i) => {
    const person = data.cast[c.who];
    if (!person) throw new Error(`shot "${shot.on}": no "${c.who}" in series.json cast`);
    const many = (shot.cast?.length ?? 1) > 1;
    const scale = many && size !== "full" ? s * 0.74 : s;
    const blinkPhase = (t + i * 1.3 + c.who.length * 0.7) % 3.1;
    // the expression can change part-way through a shot
    const k = Math.max(0, Math.min(1, (tau - dur * 0.45) / 0.25));
    let face = mixFace(MOODS[c.mood ?? "neutral"], MOODS[c.then ?? c.mood ?? "neutral"], k);
    // movement progress, eased
    const [a, b] = c.at ?? [0.1, 0.8];
    const raw = Math.max(0, Math.min(1, (p - a) / (b - a)));
    const m = raw * raw * (3 - 2 * raw);
    const lerp = (u: number, v: number) => u + (v - u) * m;
    const x = c.from === undefined ? c.x ?? 0 : lerp(c.from, c.x ?? 0);
    const walking = c.walk && raw > 0 && raw < 1;
    const stride = c.walk ? (walking ? tau * 9 : 0) : undefined;
    let dy = (walking ? -Math.abs(Math.sin(tau * 9)) * 18 : 0) + (c.lift ? lerp(c.lift[0], c.lift[1]) : 0) + (c.bend ? Math.sin(Math.PI * m) * c.bend : 0);
    if (c.laugh && p < b) {
      const beat = Math.abs(Math.sin(tau * 13));
      face = { ...MOODS.smile, lid: 0.25, open: 0.25 + 0.6 * beat };
      dy -= beat * 26;
    }
    const sized = c.grow ? lerp(c.grow[0], c.grow[1]) : 1;
    const hand = (left: boolean): [number, number] | undefined => {
      const r = (c.reach ?? []).find((q) => !!q.left === left);
      if (!r) return undefined;
      const rest: [number, number] = r.from ?? [left ? -215 : 215, 830];
      if (r.stir) return [r.to[0] + Math.cos(tau * 5) * 45, r.to[1] + Math.sin(tau * 5) * 14];
              return [lerp(rest[0], r.to[0]) + (r.wave ? Math.sin(tau * 6) * r.wave * 0.4 : 0), lerp(rest[1], r.to[1]) + (r.wave ? Math.sin(tau * 6) * r.wave : 0)];
    };
    return (
      <g key={i} transform={`translate(${540 + x} ${y + dy * scale}) scale(${scale * sized}) rotate(${Math.sin(t * 1.3 + i * 2) * 1.1})`}>
        <Person
          look={person.look}
          face={face}
          speech={speechAt(data, c.who, t)}
          pose={c.pose}
          gaze={c.lookTo !== undefined ? lerp(c.gaze ?? 0, c.lookTo) : c.gaze ?? Math.sin(Math.floor(t / 1.7) * 2.3 + i) * 0.12}
          armR={hand(false)}
          armL={hand(true)}
          prop={c.prop}
          stride={stride}
          tears={c.tears}
          wet={c.wet}
          rim={RIM[grade]}
          blink={blinkPhase < 0.14 ? 1 - Math.abs(blinkPhase - 0.07) / 0.07 : 0}
          breathe={Math.sin(t * 2.4 + i) * 6}
        />
      </g>
    );
  });
  return (
    <AbsoluteFill style={{ background: "#07080F", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${zoom})`, transformOrigin: "50% 40%" }}>
        {!shot.insert ? (
          <AbsoluteFill style={{ filter: blurred ? "blur(7px)" : undefined }}>
            <svg width={1080} height={1920}>
              <Set name={shot.set ?? "dark"} t={t} time={time} open={open} />
            </svg>
          </AbsoluteFill>
        ) : null}
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {shot.insert ? <InsertView insert={shot.insert} tau={tau} /> : null}
          {(shot.items ?? []).filter((it) => !it.front).map((it, i) =>
            p < (it.until ?? 2) ? (
              <g key={`item${i}`} transform={`translate(${it.x + ((it.to ?? it.x) - it.x) * ease(p, it.at)} ${it.y})`}>
                <Item kind={it.kind} tau={tau} />
              </g>
            ) : null,
          )}
          {people.filter((_, i) => shot.cast?.[i].behind)}
          {!shot.insert && shot.set === "gate" ? <g style={{ filter: blurred ? "blur(7px)" : undefined }} opacity={blurred && shot.cast?.every((c) => c.behind) ? 0.3 : 1}><GateBars open={open} /></g> : null}
          {people.filter((_, i) => !shot.cast?.[i].behind)}
          {(shot.items ?? []).filter((it) => it.front).map((it, i) =>
            p < (it.until ?? 2) ? (
              <g key={`front${i}`} transform={`translate(${it.x + ((it.to ?? it.x) - it.x) * ease(p, it.at)} ${it.y})`}>
                <Item kind={it.kind} tau={tau} />
              </g>
            ) : null,
          )}
        </svg>
      </AbsoluteFill>
      {/* grade: tint, rim light from the left, heavy vignette, dark lower third */}
      {grade === "warm" ? <AbsoluteFill style={{ background: "#C98A3E", opacity: 0.28, mixBlendMode: "multiply" }} /> : null}
      {grade === "cold" ? <AbsoluteFill style={{ background: "#4C74C9", opacity: 0.22, mixBlendMode: "multiply" }} /> : null}
      {grade === "danger" ? <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(200,30,30,0.5), rgba(200,30,30,0) 45%)", mixBlendMode: "screen" }} /> : null}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 80% 58% at 50% 40%, rgba(0,0,0,0) 45%, rgba(4,5,14,0.72) 100%), linear-gradient(180deg, rgba(0,0,0,0) 58%, rgba(4,5,14,0.85) 100%)",
          opacity: shot.insert ? 0.6 : lit ? 0.35 : 1,
        }}
      />
      {shot.window ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <path d="M 0 0 H 1080 V 1920 H 0 Z M 120 220 V 1280 H 960 V 220 Z" fill="#6E5A52" fillRule="evenodd" stroke={INK} strokeWidth={14} />
          <path d="M 540 220 V 1280 M 120 520 H 960" stroke="#3A2A24" strokeWidth={30} />
          <rect x={90} y={1280} width={900} height={60} fill="#8C7A68" stroke={INK} strokeWidth={10} />
        </svg>
      ) : null}
      {shot.label ? (
        <div style={{ position: "absolute", top: 190, width: "100%", textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, color: "#fff" }}>
          <div style={{ display: "inline-block", background: "rgba(10,14,30,0.88)", borderRadius: 24, padding: "18px 44px" }}>
            <div style={{ fontSize: 64, color: "#F2C14E" }}>{shot.label[0]}</div>
            <div style={{ fontSize: 38 }}>{shot.label[1]}</div>
          </div>
        </div>
      ) : null}
      {shot.peephole ? <AbsoluteFill style={{ background: "radial-gradient(circle 500px at 50% 42%, rgba(0,0,0,0) 80%, #000 100%)" }} /> : null}
    </AbsoluteFill>
  );
};

export const Episode: React.FC<EpisodeProps> = ({ folder, data }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const [font] = useState(() => delayRender("font"));
  useEffect(() => {
    document.fonts.load("800 62px Montserrat").then(() => continueRender(font));
  }, [font]);
  if (!data) return null;
  const { words, shots, part, parts, cast } = data;
  const times = shotTimes(shots, words);
  const speechEnd = words[words.length - 1].e + 0.35;
  const end = speechEnd + TAIL;
  const F = (s: number) => Math.round(s * fps);
  const last = part >= parts;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {shots.map((shot, i) => {
        const until = times[i + 1] ?? speechEnd;
        return (
          <Sequence key={i} from={F(times[i])} durationInFrames={Math.max(1, F(until) - F(times[i]))}>
            <View shot={shot} t0={times[i]} dur={until - times[i]} data={data} />
          </Sequence>
        );
      })}
      <Sequence from={F(speechEnd)}>
        <svg width={1080} height={1920}>
          <InsertView insert={{ kind: "end", title: last ? "THE END" : `PART ${part + 1}`, sub: last ? "Follow for the next story" : "Follow so you don't miss it" }} tau={t} />
        </svg>
      </Sequence>
      {t < 3 ? (
        <div style={{ position: "absolute", top: 170, width: "100%", textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, fontSize: 72, color: "#fff", textShadow: "0 5px 18px #000" }}>
          Part {part}
        </div>
      ) : null}
      <Captions words={words} cast={cast} t={t} until={speechEnd} />
      {data.watermark ? (
        // top centre: above the "Part N" title, name cards, faces and captions in every shot
        <div style={{ position: "absolute", top: 116, width: "100%", textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, fontSize: 32, color: "#fff", opacity: 0.65, textShadow: "0 2px 8px #000, 0 0 3px #000" }}>
          {data.watermark}
        </div>
      ) : null}
      <Audio src={staticFile(`${folder}/vo.wav`)} />
      <Audio src={staticFile("sfx/bed.wav")} loop volume={0.55} />
      {shots.map((shot, i) =>
        shot.sfx && !MUTED.includes(shot.sfx) ? (
          <Sequence key={i} from={F(times[i])} durationInFrames={F(Math.min(4, end - times[i]))}>
            <Audio src={staticFile(`sfx/${shot.sfx}.wav`)} volume={0.7} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};
