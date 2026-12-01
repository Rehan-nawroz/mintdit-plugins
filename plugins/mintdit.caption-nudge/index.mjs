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
      async nudgeCaptions(input = {}) {
        const project = api.project.read();
        const delta = Number(input?.seconds ?? 0.5);
        const scope = input?.scope === 'all-text' ? 'all-text' : 'captions';
        const filter = String(input?.track ?? '').trim().toLocaleLowerCase('en-US');
        if (!Number.isFinite(delta)) throw new Error('The shift must be a number of seconds.');
        if (Math.abs(delta) < 0.0005) {
          return { ok: true, summary: 'The shift is zero, so nothing changed.', delta: 0, moved: 0, scanned: 0, skipped: [] };
        }

        const targets = [];
        const skipped = [];
        let scanned = 0;
        let matchedTrack = false;

        for (const track of project.tracks) {
          if (scope === 'captions' && track.kind !== 'caption') continue;
          const name = (track.name ?? '').toLocaleLowerCase('en-US');
          if (filter !== '' && track.id.toLocaleLowerCase('en-US') !== filter && name !== filter) continue;
          matchedTrack = true;

          for (const clip of track.clips) {
            /* Caption tracks move as whole timing blocks; an empty caption still occupies time. */
            if (scope === 'all-text' && clip.text === null) continue;
            scanned += 1;
            if (track.locked) {
              if (skipped.length < 10) skipped.push({ clipId: clip.id, track: label(track), reason: 'track is locked' });
              continue;
            }
            targets.push({ clip, track });
          }
        }

        if (filter !== '' && !matchedTrack) {
          throw new Error('No ' + (scope === 'captions' ? 'caption' : 'text') + ' track matches "' + filter + '".');
        }
        if (targets.length === 0) {
          return {
            ok: true,
            summary: 'No ' + (scope === 'captions' ? 'caption' : 'text') + ' clips found.',
            delta,
            moved: 0,
            scanned,
            skipped,
          };
        }

        const starts = targets.map(({ clip }) => clip.start);
        const ends = targets.map(({ clip }) => clip.start + clip.duration);
        const first = Math.min(...starts);
        const last = Math.max(...ends);
        if (first + delta < -0.0005) {
          throw new Error(
            'That shift would start the earliest text clip at ' +
              round(first + delta) +
              ' s. Shorten the shift or move the clip forward first.',
          );
        }

        /* A batch moves one clip at a time, so free the destination first: move the rightmost
           clip first when shifting later, and the leftmost first when shifting earlier. */
        const ordered = [...targets].sort((left, right) =>
          delta > 0 ? right.clip.start - left.clip.start : left.clip.start - right.clip.start,
        );
        const ops = ordered.map(({ clip }) => ({
          op: 'clip.move',
          args: { clipId: clip.id, start: round(Math.max(0, clip.start + delta)) },
        }));
        const next = await api.project.apply(ops);
        const duration = last - first;

        return {
          ok: true,
          summary:
            'Moved ' +
            ops.length +
            ' text clip' +
            (ops.length === 1 ? '' : 's') +
            ' ' +
            (delta > 0 ? 'later' : 'earlier') +
            ' by ' +
            Math.abs(delta) +
            ' s.',
          delta,
          scope,
          trackFilter: filter === '' ? null : input.track,
          scanned,
          moved: ops.length,
          skipped,
          before: { first: round(first), last: round(last), duration: round(duration) },
          after: { first: round(first + delta), last: round(last + delta), duration: round(duration) },
          tracks: [...new Set(targets.map(({ track }) => track.id))],
          revision: next.revision,
        };
      },
    },
  };
}
