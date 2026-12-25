"""Word timings with faster-whisper (small.en, CPU) and a check against the script.

  python words.py <voice.wav> <story.txt> <words.json> ["hint words for rare terms"]

Prints the word error rate (WER 0.000 = every word heard as written), words per minute, the first word's start and the
longest gaps. The script's own spelling is always written, aligned to Whisper's times, so the captions read exactly
like the script. Output: [{"w": "word", "s": start, "e": end}, ...]
"""
import difflib
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel


def norm(t):
    return re.sub(r"[^a-z0-9' ]", "", re.sub(r"\s+", " ", t.lower())).split()


def align(toks, heard):
    """Script spelling with Whisper's times, even when the two word counts differ."""
    key = lambda t: re.sub(r"[^a-z0-9]", "", t.lower())
    res = [None] * len(toks)
    sm = difflib.SequenceMatcher(None, [key(t) for t in toks], [key(w["w"]) for w in heard], autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if i1 == i2:
            continue
        if j1 < j2:
            s, e = heard[j1]["s"], heard[j2 - 1]["e"]
        else:  # nothing heard: sit between the neighbours
            s = heard[j1 - 1]["e"] if j1 else 0.0
            e = heard[j1]["s"] if j1 < len(heard) else s + 0.2
        step = (e - s) / (i2 - i1)
        for k, i in enumerate(range(i1, i2)):
            res[i] = {"w": toks[i], "s": round(s + k * step, 3), "e": round(s + (k + 1) * step, 3)}
    return res


def main():
    wav, story, out = sys.argv[1], sys.argv[2], sys.argv[3]
    hint = sys.argv[4] if len(sys.argv) > 4 else None
    m = WhisperModel("small.en", device="cpu", compute_type="int8")
    # hand Whisper a 16 kHz array: its own file decoder breaks with some PyAV versions
    a, sr = sf.read(wav, dtype="float32", always_2d=True)
    a = a.mean(axis=1)
    a = np.interp(np.arange(0, len(a), sr / 16000), np.arange(len(a)), a).astype(np.float32)
    segs, _ = m.transcribe(a, word_timestamps=True, initial_prompt=hint)
    words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
    script = Path(story).read_text(encoding="utf-8").replace("[beat]", " ")
    ref, hyp = norm(script), norm(" ".join(w["w"] for w in words))
    d = list(range(len(hyp) + 1))
    for i, r in enumerate(ref, 1):
        p, d[0] = d[0], i
        for j, h in enumerate(hyp, 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (r != h))
    words = align(script.split(), words)
    Path(out).write_text(json.dumps(words, ensure_ascii=False, indent=0), encoding="utf-8")
    dur = words[-1]["e"]
    gaps = sorted(((round(float(b["s"] - a["e"]), 2), a["w"]) for a, b in zip(words, words[1:])), reverse=True)[:4]
    print(wav, f"WER {d[-1] / max(1, len(ref)):.3f}", f"{len(words)} words (script {len(ref)})", f"{dur:.1f}s",
          f"{len(ref) / dur * 60:.0f} wpm", "first word at", words[0]["s"], "longest gaps", gaps)
    if d[-1]:
        print("  heard:", " ".join(hyp))


if __name__ == "__main__":
    main()
