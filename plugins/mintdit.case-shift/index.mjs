const SMALL_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'but',
  'by',
  'for',
  'from',
  'in',
  'into',
  'nor',
  'of',
  'on',
  'onto',
  'or',
  'over',
  'per',
  'the',
  'to',
  'up',
  'via',
  'vs',
  'with',
  'yet',
]);

function titleWord(word, position, last) {
  const lower = word.toLocaleLowerCase('en-US');
  const clean = lower.replace(/[^a-z0-9]/g, '');
  if (position > 0 && !last && SMALL_WORDS.has(clean)) return lower;
  return lower.replace(/[a-z]/, (letter) => letter.toUpperCase());
}

function titleCase(value) {
  return value
    .split('\n')
    .map((line) => {
      const tokens = line.split(/(\s+)/);
      const wordIndexes = [];
      tokens.forEach((token, index) => {
        if (token !== '' && !/^\s+$/.test(token)) wordIndexes.push(index);
      });
      const last = wordIndexes.length - 1;
      return tokens
        .map((token, index) => {
          const position = wordIndexes.indexOf(index);
          if (position === -1) return token;
          return titleWord(token, position, position === last);
        })
        .join('');
    })
    .join('\n');
}

function sentenceCase(value) {
  return value
    .toLocaleLowerCase('en-US')
    .replace(/(^|[.!?]\s+|\n\s*)([a-z])/g, (match, before, letter) => before + letter.toUpperCase());
}

function restyle(value, mode) {
  if (mode === 'upper') return value.toLocaleUpperCase('en-US');
  if (mode === 'lower') return value.toLocaleLowerCase('en-US');
  if (mode === 'sentence') return sentenceCase(value);
  return titleCase(value);
}

function label(track) {
  return track.name || track.kind;
}

export function activate(api) {
  return {
    handlers: {
      async shiftCase(input = {}) {
        const project = api.project.read();
        const mode = ['title', 'sentence', 'upper', 'lower'].includes(input?.mode) ? input.mode : 'title';
        const scope = input?.scope === 'captions' ? 'captions' : 'all';
        const ops = [];
        const samples = [];
        const skipped = [];
        let scanned = 0;

        for (const track of project.tracks) {
          if (scope === 'captions' && track.kind !== 'caption') continue;
          for (const clip of track.clips) {
            if (clip.text === null) continue;
            scanned += 1;
            if (track.locked) {
              if (skipped.length < 10) skipped.push({ clipId: clip.id, track: label(track), reason: 'track is locked' });
              continue;
            }
            const before = clip.text.value;
            const after = restyle(before, mode);
            if (after === before) continue;
            ops.push({ op: 'clip.setText', args: { clipId: clip.id, value: after } });
            if (samples.length < 10) {
              samples.push({
                clipId: clip.id,
                track: label(track),
                before: before.length > 90 ? before.slice(0, 87) + '...' : before,
                after: after.length > 90 ? after.slice(0, 87) + '...' : after,
              });
            }
          }
        }

        if (ops.length === 0) {
          return {
            ok: true,
            summary:
              scanned === 0
                ? 'No text layers found.'
                : 'All ' + scanned + ' text layer' + (scanned === 1 ? ' is' : 's are') + ' already in ' + mode + ' case.',
            mode,
            scope,
            scanned,
            changed: 0,
            skipped,
            samples: [],
          };
        }

        const next = await api.project.apply(ops);
        return {
          ok: true,
          summary:
            'Updated ' + ops.length + ' of ' + scanned + ' text layer' + (scanned === 1 ? '' : 's') + ' to ' + mode + ' case.',
          mode,
          scope,
          scanned,
          changed: ops.length,
          skipped,
          samples,
          revision: next.revision,
        };
      },
    },
  };
}
