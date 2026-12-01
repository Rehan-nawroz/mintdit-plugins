# Audio Check

Audio Check is a read-only review of the sound in the open film. It looks for the problems
that are easy to miss when the picture is the focus: muted tracks, clips at zero volume, quiet
clips, missing sources, clips reading past the end of their source, fades that do not fit, and
long stretches of silence.

It never changes levels or timing and never uses the network.

## What it reports

- Muted audio tracks and locked tracks.
- Audio clips with no source asset, or with an asset that is not sound or picture.
- Missing assets.
- Clips at zero volume and clips below the low-level threshold.
- Clips that read beyond the end of their source file.
- Fades longer than the clip.
- Gaps between audio clips at or above the silence threshold.

## Options

- **Low level threshold** defaults to 25%. Lower it if quiet dialogue is intentional.
- **Silence threshold** defaults to 5 seconds. Raise it for films with deliberate pauses.

## Result

The result includes film totals, one row per audio track with clip count, end time, peak and
average volume, and a list of issues. Each issue has a severity, code, message, track and,
where relevant, a clip and timecode. Results are capped at 50 issues; counts cover the whole
film.

## Access

Audio Check asks for **project.read** only. It cannot change levels, timing or media files.

## License

MIT
