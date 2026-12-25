# Production reference

The stages and approvals are in `.claude/skills/make-series/SKILL.md` (type `/make-series`). In short: questions,
summary approval, scripts, voice approval, looks approval, production.

The owner's standing choices for every series are in `reference/house-style.md`.

## Scripts (`epNN.txt`)
```
# comment (not spoken)
# time: night
# action: Maya walks to the door and reaches for the handle
NARRATOR: The kitchen light was still on.
MAYA (phone, slow): Leo.
[beat]
LEO: Who is this?
```
Tags: `phone`, `door`, `whisper`, `slow`, `fast`. Mark the time of day with `# time:` and movement with `# action:`;
the shot list and animation must show both (see the standards in the skill).

## Produce, one part at a time
1. Write `epNN.shots.json`: one shot about every 2 s.
2. `python scripts/series.py build <slug> epNN --render --scale 0.5`
3. Look at stills from the whole draft (`reference/checklist.md`), fix, show the user. Check the hook, cliffhanger,
   time of day, every `# action:` and every action the narrator names. Stills cannot prove movement: compare frames
   close together.
4. After their OK: the same command without `--scale`. Output: `studio/out/<slug>-epNN.mp4`.
5. Before posting, the user listens once with sound and writes the post caption (or asks for one).

## Shot list
```json
{"on": "You can't be", "set": "bedroom", "size": "close", "move": "push", "grade": "cold", "sfx": "heart",
 "cast": [{"who": "leo", "mood": "worried", "then": "shock", "pose": "phone", "tears": true}]}
```
| Key | Values |
|---|---|
| `on` | the script words that start the shot, in order |
| `set` | bedroom, hall, door, office, street, building, pier, memorial, dark, house, gate, yard, kitchen, stairs, eliseroom, fronthall (`open` swings the cellar door), shed, cellarsteps, cellardoor (`open` swings it) |
| `time` | night (default), morning, day, evening: sky, windows and light |
| `open` | `[start, end]`, 0 to 1: a door or gate swinging |
| `size` | ecu, close, medium, full |
| `mood`, `then` | neutral, worried, shock, fear, angry, sad, smile, smirk, closed, suspicious |
| `pose` | idle, phone, ear, back |
| `insert` | cutaway instead of a set (fields in `Inserts.tsx`): paper, envelope, photo (`adult`), musicbox, padlock, keys, onekey (`gone`), cards, torn, hand, luggage, bowl, night (`n`, `of`), family, lock, voice, chat, clock, calendar, horns |
| `move` / `grade` | push, pull, pan, shake, still / night, cold, danger, warm |
| `sfx` | buzz, horns, whoosh, musicbox (boom, heart and knock are muted) |
| `label` | `[name, relationship]` name card |
| `items` | loose things: envelope, bike, suitcase, stove, blanket (puts someone in bed). `x`, `y` on screen, `to` to move it, `at` to time it, `front` to draw it over people |
| `window`, `peephole` | seen through a window pane, or a peephole |

### Making people act (inside a `cast` entry)
| Key | Does |
|---|---|
| `x`, `from`, `walk` | where they stand, where they start, legs moving |
| `at` | `[start, end]` of the movement within the shot, 0 to 1 |
| `grow`, `lift`, `bend` | come closer or go away; stand or sit; bend down and back up |
| `reach` | `[{"to": [x, y], "from", "left", "wave", "stir"}]`: move a hand |
| `prop` | envelope, pot, key, keys, bowl, brush, photo |
| `laugh`, `lookTo`, `gaze`, `tears`, `wet` | laughing, moving eyes, looking aside, crying, rain |
| `behind` | stands beyond the gate bars (on the `gate` set) |

Child versions of a character go in `series.json` cast as
`{"same_as": "jonah", "silent": true, "name": "Jonah, 11", "look": {..., "child": true}}`: they need a looks approval
and no voice.

Story-specific drawings: the `house` and `gate` sets are one particular house (every series may reuse or restyle it),
and the `family` insert holds The Seven-Night Will's names; edit `Inserts.tsx` for a new family.

`watermark` in `series.json` is the page name shown on every video; new series get `@stories_centrale`.

## Voices
- Default: Kokoro, free and local. `a*` American, `b*` British; `?f_` female, `?m_` male.
- More lifelike: set a voice to `eleven:<voice_id>` and export `ELEVENLABS_API_KEY` in your own shell. It is a paid
  service and receives the script text. Never put the key in a file.
- Your own voice or an actor: save `series/<slug>/recordings/epNN/007.wav` (number = line number in the script).

## Setup on a new machine
Needs Node 18+ and Python 3.10+.
```
cd studio && npm install && cd ..
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
```
Run the scripts with `.venv/bin/python`. The voice and timing models download on first use.

