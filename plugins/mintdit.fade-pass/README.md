# Fade Pass

Fade Pass adds a fade-in and fade-out to clips that need one. It is useful for softening the
first and last shot of a sequence, easing sound in and out, or giving a rough cut a consistent
start and finish.

## Fade length

Choose a length from 0.1 to 10 seconds. The default is 0.5 seconds. A clip shorter than twice
the requested length gets a fade capped at half its duration, so the two fades never overlap.

## Tracks

- **Picture and sound** applies to both video and audio tracks.
- **Picture only** applies to video tracks.
- **Sound only** applies to audio tracks.

Caption tracks are never changed.

## Existing fades

With **Replace existing fades** off, any clip that already has a fade-in or fade-out is left
alone and reported. Turn it on to make every selected clip match the new length.

## Use it

1. Open a film with picture or sound clips.
2. Run **Add fades**.
3. Choose a length, track scope and whether to replace existing fades.
4. The result reports how many clips changed, which tracks were affected and which clips were
   protected.

Locked tracks are skipped and reported. Running the same fade length twice is a no-op.

## Access

Fade Pass asks for **project.read** and **project.write**. It reads clip timing and writes the
two fade fields. It does not touch media files, use the network or send messages.

## License

MIT
