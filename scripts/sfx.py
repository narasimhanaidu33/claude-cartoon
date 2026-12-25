"""Sound effects and the background drone, synthesised with numpy: nothing to license."""
import numpy as np
import soundfile as sf

SR = 24000


def tone(freq, dur):
    t = np.arange(int(dur * SR)) / SR
    return np.sin(2 * np.pi * freq * t), t


def make(out):
    out.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(7)

    def save(name, a, peak):
        sf.write(out / f"{name}.wav", (a / np.abs(a).max() * peak).astype(np.float32), SR)

    a, t = tone(55, 16)
    bed = a + 0.6 * tone(82.4, 16)[0] + 0.3 * tone(110.5, 16)[0]
    save("bed", bed * (0.75 + 0.25 * np.sin(2 * np.pi * t / 8)), 0.06)
    a, t = tone(150, 0.9)
    save("buzz", np.sign(a) * (((t % 0.45) < 0.28) * 1.0), 0.18)
    a, t = tone(46, 1.6)
    save("boom", a * np.exp(-t * 3) + 0.3 * rng.standard_normal(len(t)) * np.exp(-t * 18), 0.6)
    k = np.zeros(int(1.2 * SR))
    for at in (0.0, 0.28, 0.56):
        a, t = tone(120, 0.18)
        hit = (a + 0.8 * rng.standard_normal(len(t))) * np.exp(-t * 34)
        k[int(at * SR): int(at * SR) + len(hit)] += hit
    save("knock", k, 0.55)
    h = np.zeros(int(3.2 * SR))
    for at in (0.0, 0.9, 1.8):
        t = np.arange(int(0.75 * SR)) / SR
        blast = (tone(148, 0.75)[0] + tone(186, 0.75)[0]) * np.minimum(1, t * 12) * np.minimum(1, (0.75 - t) * 6)
        h[int(at * SR): int(at * SR) + len(blast)] += blast
    save("horns", h, 0.25)
    beat = np.zeros(int(2.4 * SR))
    for at in (0.0, 0.24, 1.0, 1.24):
        a, t = tone(58, 0.2)
        beat[int(at * SR): int(at * SR) + len(t)] += a * np.exp(-t * 22)
    save("heart", beat, 0.55)
    # an original little minor-key waltz, plucked like a music box
    notes = [880, 1046.5, 1318.5, 1244.5, 1046.5, 880, 987.8, 1174.7, 1046.5, 830.6, 880]
    m = np.zeros(int(4.0 * SR))
    for i, f in enumerate(notes):
        a, t = tone(f, 0.8)
        note = (a + 0.35 * tone(f * 3.01, 0.8)[0] * np.exp(-t * 6)) * np.exp(-t * 4.5) * np.minimum(1, t * 400)
        at = int(i * 0.29 * SR)
        m[at: at + len(note)] += note[: len(m) - at]
    save("musicbox", m, 0.3)
    a, t = tone(1, 0.45)
    noise = np.convolve(rng.standard_normal(len(t)), np.ones(12) / 12, mode="same")
    save("whoosh", noise * np.sin(np.pi * t / 0.45) ** 2, 0.25)
