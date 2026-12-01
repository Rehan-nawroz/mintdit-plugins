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

### Type Audit

Finds cramped, faint or inconsistent text layers before export. It checks caption size,
line length, contrast, edge placement and all-caps runs, then summarises the fonts and
sizes used across the film.

Type Audit reads the open project. It cannot change it and does not use the network.

## Adding a plugin

A plugin needs a strict `plugin.json`, a JavaScript module entry, a readme, a license and
the permissions it will ask for. Actions declare their input schema, effects, scope and
timeout. Keep read and write effects separate so people can approve the smallest access
that does the job.

Plugins in this catalog are reviewed before they are listed. Installing from a GitHub URL
outside this catalog is supported, but Studio marks that source as unverified.

## License

MIT. Each plugin carries its own license file.
