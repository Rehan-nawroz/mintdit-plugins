const LOOKS = ['warm', 'cool', 'mono', 'vintage', 'cinematic', 'vivid', 'none'];

function round(value, places = 3) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

function label(track) {
  return track.name || track.kind;
}

export function activate(api) {
  return {
    handlers: {
      async applyLook(input = {}) {
        const project = api.project.read();
        const look = LOOKS.includes(input?.look) ? input.look : 'cinematic';
        const strength = Math.min(1, Math.max(0.05, Number(input?.strength ?? 1)));
        const scope = input?.scope === 'all' ? 'all' : 'unstyled';
        const ops = [];
        const skipped = [];
        const affectedTracks = new Set();
        let scanned = 0;
        let kept = 0;

        for (const track of project.tracks) {
          if (track.kind !== 'video') continue;
          for (const clip of track.clips) {
            if (clip.assetId === null) continue;
            scanned += 1;
            if (track.locked) {
              if (skipped.length < 10) skipped.push({ clipId: clip.id, track: label(track), reason: 'track is locked' });
              continue;
            }
            if (scope === 'unstyled' && clip.look !== 'none') {
              kept += 1;
              continue;
            }
            if (clip.look === look && Math.abs(clip.lookStrength - strength) < 0.0005) {
              kept += 1;
              continue;
            }
            ops.push({ op: 'clip.update', args: { clipId: clip.id, look, lookStrength: strength } });
            affectedTracks.add(track.id);
          }
        }

        if (ops.length === 0) {
          return {
            ok: true,
            summary:
              scanned === 0
                ? 'No picture clips found.'
                : 'No picture clips needed the ' + look + ' look.',
            look,
            strength: round(strength),
            scope,
            scanned,
            applied: 0,
            kept,
            skipped,
          };
        }

        const next = await api.project.apply(ops);
        return {
          ok: true,
          summary:
            'Applied ' +
            look +
            ' at ' +
            Math.round(strength * 100) +
            '% to ' +
            ops.length +
            ' picture clip' +
            (ops.length === 1 ? '' : 's') +
            '.',
          look,
          strength: round(strength),
          scope,
          scanned,
          applied: ops.length,
          kept,
          skipped,
          tracks: [...affectedTracks],
          revision: next.revision,
        };
      },
    },
  };
}
