# Mintdit plugins

The official plugin catalog for Mintdit Studio. Each plugin is a small local extension that
adds actions to the film you are editing. Plugins run on your computer with the access you
approve, and every action is launched by you.

## Install a plugin

1. Open **Plugins** in Mintdit Studio.
2. Choose a plugin from **Explore**.
3. Review its permissions, install it, then approve access and enable it.

Plugins are installed disabled. An action becomes available only after you approve the
permissions it declares.

## Catalog layout

`plugins.json` is the catalog index. It pins each plugin to a folder in this repository:

```text
plugins.json
plugins/
  mintdit.type-audit/
    plugin.json       action manifest
    index.mjs         ES module entry
    README.md         description shown in Studio
    LICENSE
    icon.svg
```

Every catalog entry carries the plugin id, version, publisher, license, category, folder,
readme, icon, screenshots and declared permissions. Mintdit Studio checks the downloaded
manifest against the catalog before installing, and pins the install to the catalog commit.

## Plugins

The catalog ships nine plugins. None of them use the network. Read-only plugins inspect the
open project; read-and-write plugins change it, and every write is applied as one batch.

| Plugin | Category | What it does | Access |
| --- | --- | --- | --- |
| **Type Audit** | Text | Finds cramped, faint or inconsistent text layers and summarises the fonts and sizes in use. | Reads |
| **Case Shift** | Text | Normalises text to title, sentence, upper or lower case, with an optional caption-only scope. | Reads and writes |
| **Find & Replace** | Text | Previews and replaces a literal phrase across every text layer, with case and whole-word options. | Reads and writes |
| **Caption Nudge** | Text | Slides a caption group or every text layer by the same number of seconds. | Reads and writes |
| **Look Pass** | Media | Applies one grade to picture clips, with control over strength and existing looks. | Reads and writes |
| **Fade Pass** | Media | Adds matching fade-ins and fade-outs to picture, sound or both. | Reads and writes |
| **Audio Check** | Audio | Reports muted tracks, silent or quiet clips, missing media, source overruns, oversized fades and long silences. | Reads |
| **Call Sheet** | Workflow | Turns the open cut into a shot list, track sheet, caption summary and asset inventory. | Reads |
| **Timeline Check** | Utility | Scans every track for gaps, collisions, empty layers, missing media and edge placement. | Reads |

Each plugin folder carries the same five files: `plugin.json`, `index.mjs`, `README.md`,
`LICENSE` and `icon.svg`.

## Adding a plugin

A plugin needs a strict `plugin.json`, a JavaScript module entry, a readme, a license and
the permissions it will ask for. Actions declare their input schema, effects, scope and
timeout. Keep read and write effects separate so people can approve the smallest access
that does the job.

Plugins in this catalog are reviewed before they are listed. Installing from a GitHub URL
outside this catalog is supported, but Studio marks that source as unverified.

## License

MIT. Each plugin carries its own license file.
