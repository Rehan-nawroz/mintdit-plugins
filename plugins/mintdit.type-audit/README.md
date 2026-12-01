# Type Audit

Type Audit reads the text layers in a film and points out the ones that are hard to read.
It never changes the film. Every check is a suggestion you can accept or ignore.

## What it checks

- **Size** - text smaller than 3% of the canvas height. That is 32px at 1080p.
- **Line length** - a single line longer than 72 characters.
- **Contrast** - text below a 4.5:1 ratio against the film background, or against its own box when the box is opaque.
- **Placement** - text placed within 6% of a frame edge.
- **All caps** - an all-caps line longer than 64 characters.

Fonts and font sizes are always summarised, so you can spot a film that drifted into
too many styles even when no single layer fails a check.

## Use it

1. Open a film in Mintdit Studio.
2. Open **Plugins**, choose **Type Audit**, then **Install plugin**.
3. In **Access**, approve **Read this film** and select **Enable**.
4. In **Actions**, select **Audit text layers**, then **Run action**.

The report appears below the action. It lists the film, canvas, layer count, fonts,
sizes, and up to 40 issues with the clip id, track and timeline position.

## Access

Type Audit asks for one permission, **Read this film**. It does not request write access,
the network, saved secrets or notifications. The plugin runs locally and sends nothing
off this computer.

## Development

The plugin is a single ES module. `plugin.json` declares the action, and `index.mjs`
registers its handler:

```js
export function activate(api) {
  return { handlers: { auditTypography() { /* return a report */ } } };
}
```

The handler calls `api.project.read()` and returns plain JSON. Mintdit Studio validates
the manifest before installation and runs the action with the access you approved.

## License

MIT
