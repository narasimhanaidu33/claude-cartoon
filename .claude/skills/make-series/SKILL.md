---
name: make-series
description: Create or continue a multi-part animated story for Instagram Reels and YouTube Shorts. Asks about genre and style, gets a short summary approved, then writes the scripts, settles voices and character looks, and renders the parts.
---

# make-series

Work through the stages in order. Each ends with the user's clear yes in chat; never assume one. Commands, the shot
list and setup are in `PRODUCTION.md`. Run scripts with `.venv/bin/python` from the repo root.

**Resuming:** run `python scripts/series.py status <slug>` for each folder in `series/` (ignore those starting `_`) and
continue at the stage it reports. Ask whether they want that story or a new one.

## Standards for every part
Read `reference/house-style.md` first: the owner's standing choices for every series.

These apply to the summary, the script, the shot list and the draft. Check all of them before showing any of those.

1. **Hook.** The first line and first picture raise a question the viewer needs answered.
2. **Suspense throughout.** Something new is revealed, doubted or threatened every 15-20 seconds. Build so people
   watch to the end, share it and want more.
3. **Cliffhanger.** End on suspense or mystery that makes them watch the next part. The last part ends on its twist.
4. **Characters act, not only talk.** Where the story calls for it they walk, sit, stand, turn, reach, point, pick up,
   hand over, open doors, flinch, laugh or cry. Mark each action in the script as a `# action:` line above the words it
   belongs to, so the user approves it with the dialogue.
5. **Show what is said.** If the narrator says "Jonah laughed", the viewer sees Jonah laugh.
6. **Time of day.** Sky, windows and light match the story clock: morning looks like morning, night like night. Give
   every scene a time in the script and change the background when it changes.

If the animation cannot yet do an action or a time of day, build it in `studio/src/series/` before rendering. Do not
replace it with a talking head, and tell the user if something could not be shown.

## 1. Questions (no files)
Ask with AskUserQuestion, up to 4 at a time, offering choices; "Other" lets them type their own.

- Round 1: Is it your story or mine? Genre. Mood and tone. Number of parts (5-10).
- Round 2: Storytelling style (dialogue-heavy, narrator-led, first person, found messages). Setting (country, city, era).
  Audience and limits (violence, language). Ending (closed, twist, open for another season).

If it is their story, have them tell it and ask only what is missing. If it is yours, pitch three premises
(title, two-line logline, the big twist) and let them pick or mix.

## 2. Summary for approval (no files)
Put a summary **in chat**, readable in two minutes. Do not send full scripts.

```
TITLE — logline
Main characters: one line each (who they are, what they want)
Part 1: what happens, 2 lines. Ends on: ...
...one block per part
Ending: ...
```
Show each part's hook and cliffhanger. Include every twist: they are approving the whole story. Revise until they say yes.
All stories and characters are original; a reference video gives style only.

## 3. Write the files (only after that yes)
1. `python scripts/series.py new <slug> --title "..." --parts N`
2. Put the approved summary, word for word, in `series/<slug>/summary.md`.
3. `python scripts/series.py approve <slug> story`
4. Write `epNN.txt` for every part, following the summary and `reference/series-direction.md`. Run
   `series.py check <slug>` and fix everything.

Tell them the scripts are ready, with length per part. Offer the full text (`series.py script <slug>`) only as an
option. If a script has to depart from the summary, say so and get the new summary approved.

## 4. Voices
Add the narrator and each character to `series.json` with a proposed look (no voice yet), run
`series.py audition <slug>`, and send the listening page. Record each pick as `voice`, then
`series.py approve <slug> voices`.

## 5. Character looks
Run `series.py cast <slug>` and send the picture. Change what they ask and send it again. After their yes:
`series.py approve <slug> looks`. Nothing with these characters is rendered before this.

## 6. Produce
One part at a time, as in `PRODUCTION.md`. First the user approves that part's script, with its actions and times of
day. Then: shot list, half-size draft, their OK, full-size render.

- **Continuity between parts.** Every part after the first opens with the previous part's last moment (its final two
  or three lines, same pictures), then moves on. So write each ending as the next part's opening: self-contained,
  clear to someone who scrolls onto it cold, and ending on a question or a shock.
- **Places make physical sense.** A building seen through a gate has walls, a door, ground and a path. Put people on
  the right side of gates, doors and windows: someone waiting to be let in is outside, the others are inside.
- **Watermark.** Every video carries the page name `@stories_centrale` (note the final e), top centre, set by
  `watermark` in `series.json`. Never remove it, and keep titles, cards and captions clear of it.
