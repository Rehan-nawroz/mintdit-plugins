# Call Sheet

Call Sheet turns the open project into a compact production sheet. It is useful when handing a
cut to another editor, writing notes for a review, or checking which source files the film
actually uses.

It reads the project and returns plain JSON. It does not change the cut and never uses the
network.

## What it includes

- Film name, canvas, frame rate, duration, start time and revision.
- A row for every track with its clip count, end time and visibility state.
- Picture clips in timeline order with source file, source in point, speed and look.
- Caption totals, the first and last caption, and a short sample.
- Audio clip totals, quiet clips and the highest volume on any audio clip.
- Every asset with its use count, plus the unused assets.
- Warnings for unused media and silent audio.

## Use it

1. Open a film.
2. Run **Build a call sheet**.
3. Set **Shot limit** if the film has more picture clips than you want to read at once.
   The total shot count is always reported.

The sheet is returned as JSON, so any field can be copied into notes or passed to an agent.
Timeline positions use seconds. The human-readable `shotLines` array uses timecode.

## Access

Call Sheet asks for **project.read** only. It cannot write to the project.

## License

MIT
