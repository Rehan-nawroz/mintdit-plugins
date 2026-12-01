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
      async addFades(input = {}) {
        const project = api.project.read();
        const seconds = Math.min(10, Math.max(0.1, Number(input?.seconds ?? 0.5)));
        const scope = ['both', 'video', 'audio'].includes(input?.scope) ? input.scope : 'both';
        const replaceExisting = input?.replaceExisting === true;
        const ops = [];
        const skippedLocked = [];
        const skippedExisting = [];
        const affectedTracks = new Set();
        let scanned = 0;

        for (const track of project.tracks) {
          if (scope !== 'both' && track.kind !== scope) continue;
          if (track.kind !== 'video' && track.kind !== 'audio') continue;
          for (const clip of track.clips) {
            if (clip.duration <= 0) continue;
            scanned += 1;
            if (track.locked) {
              if (skippedLocked.length < 10) {
                skippedLocked.push({ clipId: clip.id, track: label(track), reason: 'track is locked' });
              }
              continue;
            }
            if (!replaceExisting && (clip.fadeIn > 0 || clip.fadeOut > 0)) {
              if (skippedExisting.length < 10) {
                skippedExisting.push({ clipId: clip.id, track: label(track), fadeIn: clip.fadeIn, fadeOut: clip.fadeOut });
              }
              continue;
            }
            const fade = round(Math.min(seconds, clip.duration / 2));
            if (fade <= 0) continue;
            if (Math.abs(clip.fadeIn - fade) < 0.0005 && Math.abs(clip.fadeOut - fade) < 0.0005) {
              if (skippedExisting.length < 10) {
                skippedExisting.push({ clipId: clip.id, track: label(track), reason: 'already has this fade' });
              }
              continue;
            }
            ops.push({ op: 'clip.update', args: { clipId: clip.id, fadeIn: fade, fadeOut: fade } });
            affectedTracks.add(track.id);
          }
        }

        if (ops.length === 0) {
          return {
            ok: true,
            summary:
              scanned === 0
                ? 'No picture or sound clips found for this scope.'
                : 'No clips needed new fades.',
            seconds: round(seconds),
            scope,
            replaceExisting,
            scanned,
            applied: 0,
            skippedExisting,
            skippedLocked,
          };
        }

        const next = await api.project.apply(ops);
        return {
          ok: true,
          summary:
            'Added fades of up to ' +
            Math.min(seconds, 10) +
            ' s to ' +
            ops.length +
            ' clip' +
            (ops.length === 1 ? '' : 's') +
            '.',
          seconds: round(seconds),
          scope,
          replaceExisting,
          scanned,
          applied: ops.length,
          skippedExisting,
          skippedLocked,
          tracks: [...affectedTracks],
          revision: next.revision,
        };
      },
    },
  };
}
