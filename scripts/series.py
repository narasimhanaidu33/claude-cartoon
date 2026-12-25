"""One tool for every series.

  python scripts/series.py new <slug> --title "..." --parts 8   start a series folder
  python scripts/series.py status <slug>                        what is written, approved and rendered
  python scripts/series.py check <slug>                         speakers, length of each part
  python scripts/series.py script <slug>                       all scripts in one document to read
  python scripts/series.py approve <slug> story|voices|looks     ONLY after the user said yes to it
  python scripts/series.py voices [--say "..."]                 audition samples of the free voices
  python scripts/series.py audition <slug>                     a listening page: several voices for each character
  python scripts/series.py cast <slug>                          picture of every character's expressions
  python scripts/series.py build <slug> ep01 [--render]         voices, timings, sound, video

Folders starting with "_" are test fixtures and need no approval.
"""
import argparse
import base64
import hashlib
import io
import json
import os
import re
import subprocess
import sys
import urllib.request
from html import escape
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
STUDIO = ROOT / "studio"
SERIES = ROOT / "series"
SR = 24000
WPM = 185  # measured on finished parts: 182 to 191 words a minute
AUDITION = ["am_michael", "am_fenrir", "am_onyx", "am_puck", "am_echo", "bm_george", "bm_fable",
            "af_heart", "af_bella", "af_nicole", "af_sarah", "bf_emma", "bf_isabella"]


def load(slug):
    if not re.fullmatch(r"_?[a-z0-9][a-z0-9-]*", slug):
        sys.exit("series names are lower case letters, digits and dashes")
    d = SERIES / slug
    if not (d / "series.json").exists():
        sys.exit(f"no series/{slug}/series.json")
    cfg = json.loads((d / "series.json").read_text(encoding="utf-8"))
    # "same_as": a second name for the same person, with the same voice and look
    for key, c in cfg["cast"].items():
        if "same_as" in c:
            cfg["cast"][key] = {**cfg["cast"][c["same_as"]], **c}
    return d, cfg


def parse(path):
    """'NAME (tag, tag): text' lines and '[beat]' pauses."""
    out = []
    for n, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if line == "[beat]":
            out.append(None)
            continue
        m = re.fullmatch(r"([A-Z][A-Z0-9_ ]*?)\s*(?:\(([^)]*)\))?:\s*(.+)", line)
        if not m:
            sys.exit(f"{path.name} line {n}: expected 'NAME: words', '[beat]' or '# comment'")
        tags = [t.strip() for t in (m[2] or "").split(",") if t.strip()]
        out.append({"who": m[1].lower().replace(" ", "_"), "tags": tags, "text": m[3]})
    return out


def scripts(d):
    return sorted(d.glob("ep[0-9]*.txt"))


# What each approval covers. Changing it afterwards cancels that approval.
GATES = ("story", "voices", "looks")


def fingerprint(d, cfg, gate):
    if gate == "story":
        f = d / "summary.md"
        data = f.read_text(encoding="utf-8") if f.exists() else ""
    else:
        key = "voice" if gate == "voices" else "look"
        people = {"narrator": cfg["narrator"], **{k: v for k, v in cfg["cast"].items() if not v.get("silent")}} if gate == "voices" else cfg["cast"]
        data = json.dumps({k: v.get(key) for k, v in people.items()}, sort_keys=True)
    return hashlib.sha256(data.encode()).hexdigest()


def missing_approvals(d, cfg):
    f = d / "approval.json"
    done = json.loads(f.read_text()) if f.exists() else {}
    return [g for g in GATES if done.get(g) != fingerprint(d, cfg, g)]


def require_story(d, cfg):
    if not d.name.startswith("_") and "story" in missing_approvals(d, cfg):
        sys.exit("the story summary is not approved yet: characters and voices come after that")


def check(d, cfg, quiet=False):
    problems = []
    for p in scripts(d):
        lines = [x for x in parse(p) if x]
        words = sum(len(x["text"].split()) for x in lines)
        secs = words / WPM * 60 + 0.5 * sum(x is None for x in parse(p)) + 2.6
        unknown = sorted({x["who"] for x in lines} - set(cfg["cast"]) - {"narrator"})
        lo, hi = cfg.get("seconds", [90, 180])
        note = "" if lo <= secs <= hi else f"  <-- outside {lo}-{hi} s"
        if not quiet:
            print(f"{p.name}: {words} words, about {secs:.0f} s, {len(lines)} lines{note}")
        if unknown:
            problems.append(f"{p.name}: no cast entry for {', '.join(unknown)}")
    missing = [f"ep{i:02}.txt" for i in range(1, cfg["parts"] + 1) if not (d / f"ep{i:02}.txt").exists()]
    if missing:
        problems.append("scripts not written yet: " + ", ".join(missing))
    return problems


def cmd_new(a):
    d = SERIES / a.slug
    if d.exists() or not re.fullmatch(r"[a-z0-9][a-z0-9-]*", a.slug):
        sys.exit("that series exists already, or the name is not lower case letters, digits and dashes")
    d.mkdir(parents=True)
    cfg = {"title": a.title, "parts": a.parts, "seconds": [90, 180], "watermark": "@stories_centrale", "narrator": {"speed": 1.0}, "cast": {}}
    (d / "series.json").write_text(json.dumps(cfg, indent=2) + "\n")
    (d / "summary.md").write_text("")
    print("created", d.relative_to(ROOT))


def cmd_status(a):
    d, cfg = load(a.slug)
    todo = missing_approvals(d, cfg)
    print(f"{cfg['title']}: {len(scripts(d))} of {cfg['parts']} scripts written")
    for g in GATES:
        print(f"  {g}: {'waiting for approval' if g in todo else 'approved'}")
    for i in range(1, cfg["parts"] + 1):
        ep = f"ep{i:02}"
        state = "script written" if (d / f"{ep}.txt").exists() else "no script"
        extra = (", shots" if (d / f"{ep}.shots.json").exists() else "") + (", rendered" if (STUDIO / "out" / f"{a.slug}-{ep}.mp4").exists() else "")
        print(f"  {ep}: {state}{extra}")


def cmd_check(a):
    d, cfg = load(a.slug)
    for p in check(d, cfg):
        print("PROBLEM:", p)


def cmd_script(a):
    """All the scripts in one readable document for the user to approve."""
    d, cfg = load(a.slug)
    name = lambda who: cfg["cast"].get(who, {}).get("name", who.title())
    out = [f"# {cfg['title']}: full script", ""]
    for p in scripts(d):
        out += [f"## Part {int(p.stem[2:])}", ""]
        for x in parse(p):
            if x is None:
                out += ["*(pause)*", ""]
                continue
            tags = f" *({', '.join(x['tags'])})*" if x["tags"] else ""
            out += [x["text"] if x["who"] == "narrator" else f"**{name(x['who']).upper()}**{tags}: {x['text']}", ""]
    path = STUDIO / "out" / f"{a.slug}-script.md"
    path.parent.mkdir(exist_ok=True)
    path.write_text("\n".join(out), encoding="utf-8")
    print(path.relative_to(ROOT))


def cmd_approve(a):
    """Record one approval. Run only after the user said yes in chat."""
    d, cfg = load(a.slug)
    todo = missing_approvals(d, cfg)
    earlier = [g for g in GATES[: GATES.index(a.gate)] if g in todo]
    if earlier:
        sys.exit(f"approve {earlier[0]} first")
    if a.gate == "story" and len((d / "summary.md").read_text(encoding="utf-8").strip()) < 200:
        sys.exit("summary.md does not hold the approved summary yet")
    if a.gate == "voices" and not all(p.get("voice") for p in [cfg["narrator"], *cfg["cast"].values()]):
        sys.exit("every character needs a voice first")
    if a.gate != "story" and not cfg["cast"]:
        sys.exit("there is no cast in series.json yet")
    f = d / "approval.json"
    done = json.loads(f.read_text()) if f.exists() else {}
    done[a.gate] = fingerprint(d, cfg, a.gate)
    f.write_text(json.dumps(done, indent=2) + "\n")
    print(f"{cfg['title']}: {a.gate} approved")


class Voices:
    """Free local Kokoro voices; 'eleven:<voice_id>' uses ElevenLabs if ELEVENLABS_API_KEY is set."""

    def __init__(self):
        self.kokoro = None

    def say(self, text, voice, speed):
        if voice.startswith("eleven:"):
            key = os.environ.get("ELEVENLABS_API_KEY")
            if not key:
                sys.exit("set ELEVENLABS_API_KEY in your shell to use ElevenLabs voices")
            vid = voice.split(":", 1)[1]
            if not re.fullmatch(r"[A-Za-z0-9]+", vid):
                sys.exit("bad ElevenLabs voice id")
            req = urllib.request.Request(
                f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=pcm_24000",
                data=json.dumps({"text": text, "model_id": "eleven_multilingual_v2", "voice_settings": {"speed": speed}}).encode(),
                headers={"xi-api-key": key, "Content-Type": "application/json"})
            with urllib.request.urlopen(req) as r:
                return np.frombuffer(r.read(), dtype="<i2").astype(np.float32) / 32768
        if self.kokoro is None:
            import tts
            tts.ensure_model()
            from kokoro_onnx import Kokoro
            self.kokoro = Kokoro(str(tts.K / "kokoro-v1.0.onnx"), str(tts.K / "voices-v1.0.bin"))
        a, _ = self.kokoro.create(text, voice=voice, speed=speed, lang="en-gb" if voice.startswith("b") else "en-us")
        return a


def effect(a, tags):
    """'phone' and 'door' change the sound of a voice."""
    band = (320, 3200) if "phone" in tags else (0, 900) if "door" in tags else None
    if not band:
        return a
    spec = np.fft.rfft(a)
    f = np.fft.rfftfreq(len(a), 1 / SR)
    spec[(f < band[0]) | (f > band[1])] *= 0.08
    return np.fft.irfft(spec, len(a)).astype(np.float32)


def cmd_voices(a):
    out = STUDIO / "out" / "voices"
    out.mkdir(parents=True, exist_ok=True)
    v = Voices()
    for name in AUDITION:
        y = v.say(a.say, name, 1.0)
        sf.write(out / f"{name}.wav", y, SR)
    print(f"{len(AUDITION)} samples in {out.relative_to(ROOT)}  (a = American, b = British; f = female, m = male)")


# candidates and a test line by kind of role; a cast entry may override with "audition": [...] and "line": "..."
CANDIDATES = {
    "narrator": ["bm_george", "am_michael", "bm_fable", "af_nicole"],
    "man": ["am_michael", "am_puck", "am_fenrir", "am_echo", "am_onyx", "bm_lewis"],
    "woman": ["af_heart", "af_bella", "af_sarah", "bf_emma", "bf_isabella", "af_kore"],
}
LINES = {
    "narrator": "The phone lit up at a quarter past two. Nobody had called that number in a year. He did not want to look. He looked.",
    "man": "No. That isn't possible. I was there, I saw it happen. So who have you been talking to?",
    "woman": "Listen to me, please. You can't trust him. If he knocks tonight, do not open that door.",
}


def cmd_audition(a):
    """One page per series: every character, several voices, the same line."""
    d, cfg = load(a.slug)
    require_story(d, cfg)
    v = Voices()
    out = STUDIO / "out"
    out.mkdir(exist_ok=True)
    roles = [("narrator", "Narrator", "narrator", cfg["narrator"])]
    roles += [(k, c["name"], c["look"]["build"], c) for k, c in cfg["cast"].items() if "same_as" not in c]
    html = [f"<!doctype html><meta charset=utf-8><title>Voices: {escape(cfg['title'])}</title>",
            "<style>body{font:16px system-ui;max-width:640px;margin:24px auto;padding:0 16px}div{margin:6px 0}"
            "b{display:inline-block;width:170px}audio{vertical-align:middle;height:34px}</style>",
            f"<h1>{escape(cfg['title'])}: voice choices</h1><p>Pick one code per character.</p>"]
    for key, name, kind, person in roles:
        line = person.get("line", LINES[kind])
        options = person.get("audition", CANDIDATES[kind])
        if person.get("voice") and person["voice"] not in options:
            options = [person["voice"], *options]
        html.append(f"<h2>{escape(name)}</h2><p><i>{escape(line)}</i></p>")
        for voice in options:
            buf = io.BytesIO()
            y = v.say(line, voice, 1.0)
            sf.write(buf, y / max(1e-6, np.abs(y).max()) * 0.8, SR, format="WAV", subtype="PCM_16")
            data = base64.b64encode(buf.getvalue()).decode()
            current = " (now)" if voice == person.get("voice") else ""
            html.append(f'<div><b>{escape(voice)}{current}</b><audio controls preload=none src="data:audio/wav;base64,{data}"></audio></div>')
    path = out / f"{a.slug}-voices.html"
    path.write_text("\n".join(html), encoding="utf-8")
    print(path.relative_to(ROOT))


def remotion(*args):
    subprocess.run(["npx", "remotion", *args, "--log=error"], check=True, cwd=STUDIO)


def cmd_cast(a):
    d, cfg = load(a.slug)
    require_story(d, cfg)
    out = STUDIO / "out"
    out.mkdir(exist_ok=True)
    props = out / "cast.json"
    props.write_text(json.dumps({"cast": {k: c for k, c in cfg["cast"].items() if "same_as" not in c or c.get("silent")}}))
    remotion("still", "src/index.tsx", "CastSheet", f"out/{a.slug}-cast.png", f"--props={props}")
    print(f"studio/out/{a.slug}-cast.png")


def cmd_build(a):
    d, cfg = load(a.slug)
    if not re.fullmatch(r"ep\d\d", a.ep):
        sys.exit("episode must look like ep01")
    script, shots = d / f"{a.ep}.txt", d / f"{a.ep}.shots.json"
    todo = [] if a.slug.startswith("_") else missing_approvals(d, cfg)
    if todo:
        sys.exit(f"NOT APPROVED: waiting for the user's approval of {', '.join(todo)}")
    if not script.exists():
        sys.exit(f"no {script.name}")
    if not shots.exists():
        sys.exit(f"write {shots.relative_to(ROOT)} first (see PRODUCTION.md)")

    import pyloudnorm
    from faster_whisper import WhisperModel

    import sfx
    import tts
    from words import align

    voices, whisper = Voices(), WhisperModel("small.en", device="cpu", compute_type="int8")
    parts, words, t = [], [], 0.0
    lines = parse(script)
    for n, line in enumerate(lines):
        if line is None:
            parts.append(np.zeros(int(0.5 * SR), np.float32))
            t += 0.5
            continue
        who = line["who"]
        person = cfg["narrator"] if who == "narrator" else cfg["cast"][who]
        speed = person.get("speed", 1.0) * (0.88 if "slow" in line["tags"] else 1.12 if "fast" in line["tags"] else 1.0)
        own = d / "recordings" / a.ep / f"{n + 1:03}.wav"  # a recorded line replaces the computer voice
        if own.exists():
            y, sr = sf.read(own, dtype="float32", always_2d=True)
            y = y.mean(axis=1)
            y = np.interp(np.arange(0, len(y), sr / SR), np.arange(len(y)), y).astype(np.float32)
        else:
            y = voices.say(line["text"], person["voice"], speed)
        idx = np.where(np.abs(y) > 0.012)[0]
        y = y[max(0, idx[0] - int(0.02 * SR)): idx[-1] + int(0.08 * SR)]
        y, _ = tts.cap_pauses(y, SR)
        # even out the voices, then quieten whispers
        rms = np.sqrt(np.mean(y[np.abs(y) > 0.012] ** 2))
        y = y * (0.11 / rms) * (0.6 if "whisper" in line["tags"] else 1.0)
        y16 = np.interp(np.arange(0, len(y), SR / 16000), np.arange(len(y)), y).astype(np.float32)
        segs, _ = whisper.transcribe(y16, word_timestamps=True, initial_prompt=line["text"] if len(line["text"]) < 40 else None)
        dur = len(y) / SR
        heard = [{"w": w.word.strip(), "s": w.start, "e": min(w.end, dur)} for s in segs for w in s.words]
        for w in align(line["text"].split(), heard or [{"w": "", "s": 0.0, "e": dur}]):
            words.append({"w": w["w"], "s": round(w["s"] + t, 3), "e": round(max(w["e"], w["s"] + 0.08) + t, 3), "who": who})
        gap = np.zeros(int(0.14 * SR), np.float32)
        parts += [effect(y, line["tags"]).astype(np.float32), gap]
        t += dur + len(gap) / SR

    audio = np.concatenate(parts)
    gain = 10 ** ((-15 - pyloudnorm.Meter(SR).integrated_loudness(audio)) / 20)
    audio = np.tanh(audio * gain / 0.85) * 0.85  # soft limit
    folder = f"{a.slug.lstrip('_')}-{a.ep}"
    pub = STUDIO / "public" / "build" / folder
    pub.mkdir(parents=True, exist_ok=True)
    sf.write(pub / "vo.wav", audio, SR)
    step = SR // 30
    env = np.array([np.sqrt(np.mean(audio[i: i + step] ** 2)) for i in range(0, len(audio), step)])
    env = np.clip(env / (np.percentile(env, 92) + 1e-9), 0, 1)
    data = {"part": int(a.ep[2:]), "parts": cfg["parts"], "watermark": cfg.get("watermark", "@stories_centrale"), "cast": cfg["cast"], "words": words,
            "env": [round(float(x), 2) for x in env], "shots": json.loads(shots.read_text(encoding="utf-8"))}
    (pub / "episode.json").write_text(json.dumps(data, ensure_ascii=False))
    sfx.make(STUDIO / "public" / "sfx")
    total = words[-1]["e"] + 2.95
    print(f"{a.ep}: {total:.0f} s, {len(words)} words, {len(data['shots'])} shots")
    if a.render:
        out = f"out/{a.slug}-{a.ep}.mp4"
        props = pub / "props.json"
        props.write_text(json.dumps({"folder": f"build/{folder}"}))
        remotion("render", "src/index.tsx", "Episode", out, f"--props={props}", f"--scale={a.scale}")
        print(f"studio/{out}")


def main():
    p = argparse.ArgumentParser()
    s = p.add_subparsers(dest="cmd", required=True)
    n = s.add_parser("new")
    n.add_argument("slug")
    n.add_argument("--title", required=True)
    n.add_argument("--parts", type=int, default=8)
    for name in ("status", "check", "cast", "audition", "script"):
        s.add_parser(name).add_argument("slug")
    g = s.add_parser("approve")
    g.add_argument("slug")
    g.add_argument("gate", choices=GATES)
    v = s.add_parser("voices")
    v.add_argument("--say", default="Don't let him drive you tomorrow. I mean it. Something is very wrong.")
    b = s.add_parser("build")
    b.add_argument("slug")
    b.add_argument("ep")
    b.add_argument("--render", action="store_true")
    b.add_argument("--scale", type=float, default=1.0)
    a = p.parse_args()
    globals()[f"cmd_{a.cmd}"](a)


if __name__ == "__main__":
    main()
