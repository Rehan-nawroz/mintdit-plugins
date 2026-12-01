const MAX_SAMPLES = 20;
const MAX_TEXT = 1500;

function escapePattern(value) {
  return value.replace(/[.*+?^$|()[\]{}\\]/g, '\\$&');
}

function matcher(query, matchCase, wholeWord) {
  const escaped = escapePattern(query);
  const boundary =
    wholeWord && /^[\p{L}\p{N}_]$/u.test(query[0]) && /^[\p{L}\p{N}_]$/u.test(query[query.length - 1]);
  return new RegExp(boundary ? '\\b' + escaped + '\\b' : escaped, matchCase ? 'g' : 'gi');
}

function label(track) {
  return track.name || track.kind;
}

function short(value) {
  return value.length > 100 ? value.slice(0, 97) + '...' : value;
}

function scan(project, input) {
  const query = String(input?.query ?? '');
  if (query === '') throw new Error('Enter a phrase to find.');
  const replacement = String(input?.replacement ?? '');
  const matchCase = input?.matchCase === true;
  const wholeWord = input?.wholeWord === true;
  const ops = [];
  const samples = [];
  const skipped = [];
  let total = 0;
  let layers = 0;
  let scanned = 0;

  for (const track of project.tracks) {
    for (const clip of track.clips) {
      if (clip.text === null) continue;
      scanned += 1;
      if (track.locked) {
        if (skipped.length < 10) skipped.push({ clipId: clip.id, track: label(track), reason: 'track is locked' });
        continue;
      }

      const before = clip.text.value;
      const found = before.match(matcher(query, matchCase, wholeWord));
      if (found === null) continue;
      const after = before.replace(matcher(query, matchCase, wholeWord), () => replacement);
      if (after === before) continue;
      if (after.length > MAX_TEXT) {
        if (skipped.length < 10) {
          skipped.push({
            clipId: clip.id,
            track: label(track),
            reason: 'result would exceed ' + MAX_TEXT + ' characters',
          });
        }
        continue;
      }

      total += found.length;
      layers += 1;
      ops.push({ op: 'clip.setText', args: { clipId: clip.id, value: after } });
      if (samples.length < MAX_SAMPLES) {
        samples.push({
          clipId: clip.id,
          track: label(track),
          replacements: found.length,
          before: short(before),
          after: short(after),
        });
      }
    }
  }

  return { query, replacement, matchCase, wholeWord, total, layers, scanned, ops, samples, skipped };
}

export function activate(api) {
  return {
    handlers: {
      previewReplacements(input = {}) {
        const result = scan(api.project.read(), input);
        return {
          ok: true,
          summary:
            result.total === 0
              ? 'No matches for "' + result.query + '".'
              : result.total +
                ' match' +
                (result.total === 1 ? '' : 'es') +
                ' in ' +
                result.layers +
                ' text layer' +
                (result.layers === 1 ? '' : 's') +
                '. Nothing was written.',
          query: result.query,
          replacement: result.replacement,
          matchCase: result.matchCase,
          wholeWord: result.wholeWord,
          total: result.total,
          layers: result.layers,
          scanned: result.scanned,
          samples: result.samples,
          skipped: result.skipped,
        };
      },

      async replaceText(input = {}) {
        const result = scan(api.project.read(), input);
        if (result.ops.length === 0) {
          return {
            ok: true,
            summary:
              result.total === 0
                ? 'No matches for "' + result.query + '".'
                : 'Matches were found, but replacing them would not change the text.',
            query: result.query,
            replacement: result.replacement,
            total: 0,
            layers: 0,
            changed: 0,
            skipped: result.skipped,
            samples: [],
          };
        }
        const next = await api.project.apply(result.ops);
        return {
          ok: true,
          summary:
            'Replaced ' +
            result.total +
            ' match' +
            (result.total === 1 ? '' : 'es') +
            ' in ' +
            result.layers +
            ' text layer' +
            (result.layers === 1 ? '' : 's') +
            '.',
          query: result.query,
          replacement: result.replacement,
          total: result.total,
          layers: result.layers,
          changed: result.ops.length,
          skipped: result.skipped,
          samples: result.samples,
          revision: next.revision,
        };
      },
    },
  };
}
