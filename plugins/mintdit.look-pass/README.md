# Look Pass

Look Pass applies one grade across the picture in a single step. It is useful for giving a
rough assembly a consistent starting point without grading clip by clip.

It sets the look and look strength only. Manual brightness, contrast, saturation, temperature,
crop, placement and timing are left untouched.

## Looks

- **Warm** lifts skin and sunlight tones.
- **Cool** leans the picture toward blue.
- **Mono** removes colour.
- **Vintage** softens colour and contrast.
- **Cinematic** deepens contrast with a restrained colour cast.
- **Vivid** raises colour intensity.
- **None** clears the look.

## Strength

Strength runs from 5% to 100%. A lower value mixes the look in gently; 100% uses the full
grade. The default is 100%.

## Scope

**Only unstyled clips** protects any picture clip that already has a look. **Every picture
clip** overwrites existing looks. Locked tracks are skipped and reported.

## Use it

1. Open a film with picture clips.
2. Run **Apply a look**.
3. Pick a look, strength and scope.
4. The result reports how many clips changed and how many were protected.

Text-only layers on video tracks are not treated as picture clips. Running the same look and
strength twice is a no-op.

## Access

Look Pass asks for **project.read** and **project.write**. It reads clip grades and writes the
look fields. It does not touch media files, use the network or send messages.

## License

MIT
