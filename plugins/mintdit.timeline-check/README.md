# Timeline Check

Timeline Check reads the open film and reports the small problems that are easy to miss before
export: clips pointing at missing media, overlaps inside a track, empty clips, long gaps,
oversized fades and layers placed too close to the frame edge.

It is a read-only check. It never changes the cut and never uses the network.

## What it looks at

- Missing assets and empty clips.
- Zero-length clips and overlapping clips on the same track.
- Picture or sound gaps at or above the threshold you choose.
- Caption clips without text.
- Fades longer than the clip they belong to.
- Layers whose centre is close to the canvas edge.
- Unused assets and locked tracks.
- Empty films.

## Use it

1. Open a film.
2. Run **Check the timeline**.
3. Read the summary and work through errors first, then warnings, then notes.

The **Gap threshold** field defaults to 2 seconds. Caption tracks are excluded from gap reports
because pauses between captions are normal.

## Result

The action returns a short summary, film totals, one row per track and a list of issues. Every
issue includes a code, a severity, a readable message, the track and, when relevant, the clip
and timecode. Results are capped at 60 issues; the counts still cover the whole film.

## Access

Timeline Check asks for **project.read** only. It cannot write to the project.

## License

MIT
