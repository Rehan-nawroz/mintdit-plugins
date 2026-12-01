const MAX_ISSUES = 60;
const EPSILON = 0.001;

function round(value, places = 3) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

function clock(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60);
  return minutes + ':' + String(whole % 60).padStart(2, '0');
}

function label(track) {
  return track.name || track.kind;
}

export function activate(api) {
  return {
    handlers: {
      checkTimeline(input = {}) {
        const project = api.project.read();
        const gapSeconds = Number(input?.gapSeconds ?? 2);
        const assets = new Map(project.assets.map((asset) => [asset.id, asset]));
        const used = new Set();
        const issues = [];
        const tracks = [];
        let clipCount = 0;

        const report = (severity, code, message, extra = {}) => {
          issues.push({ severity, code, message, ...extra });
        };

        for (const track of project.tracks) {
          const clips = [...track.clips].sort((left, right) => left.start - right.start);
          const end = clips.reduce((latest, clip) => Math.max(latest, clip.start + clip.duration), 0);
          clipCount += clips.length;

          tracks.push({
            id: track.id,
            name: track.name,
            kind: track.kind,
            clips: clips.length,
            end: round(end),
            hidden: track.hidden,
            muted: track.muted,
            locked: track.locked,
          });

          if (track.locked) {
            report('note', 'track-locked', label(track) + ' is locked, so edits will skip it.', {
              trackId: track.id,
              track: label(track),
            });
          }

          clips.forEach((clip, index) => {
            const where = {
              trackId: track.id,
              track: label(track),
              clipId: clip.id,
              at: clock(clip.start),
            };

            if (clip.duration <= 0) {
              report('error', 'zero-duration', 'Clip at ' + clock(clip.start) + ' has no duration.', where);
            }

            if (clip.assetId === null && clip.text === null) {
              report('warning', 'empty-clip', 'Clip at ' + clock(clip.start) + ' has neither media nor text.', where);
            }

            if (clip.assetId !== null) {
              const asset = assets.get(clip.assetId);
              if (asset === undefined) {
                report('error', 'missing-asset', 'Clip points at asset ' + clip.assetId + ', which is not in the project.', where);
              } else {
                used.add(asset.id);
              }
            }

            if (track.kind === 'caption' && clip.text === null) {
              report('warning', 'caption-without-text', 'A caption clip has no text block.', where);
            }

            if (clip.text !== null && clip.text.value.trim() === '') {
              report('note', 'empty-text', 'Text layer at ' + clock(clip.start) + ' is empty.', where);
            }

            if (clip.fadeIn + clip.fadeOut > clip.duration + EPSILON) {
              report(
                'error',
                'fades-too-long',
                'Fades last ' + round(clip.fadeIn + clip.fadeOut) + ' s on a ' + round(clip.duration) + ' s clip.',
                where,
              );
            }

            if (clip.x < 0.05 || clip.x > 0.95 || clip.y < 0.03 || clip.y > 0.97) {
              report(
                'note',
                'edge-placement',
                'Layer centre sits at ' + round(clip.x, 2) + ', ' + round(clip.y, 2) + '; part of it may leave the frame.',
                where,
              );
            }

            if (index > 0) {
              const previous = clips[index - 1];
              const previousEnd = previous.start + previous.duration;
              const gap = clip.start - previousEnd;
              if (gap < -EPSILON) {
                report(
                  'error',
                  'overlap',
                  'Clip overlaps the previous clip by ' + round(-gap) + ' s.',
                  { ...where, previousClipId: previous.id },
                );
              } else if (track.kind !== 'caption' && gap >= gapSeconds - EPSILON) {
                report(
                  'warning',
                  'gap',
                  round(gap) + ' s gap after ' + clock(previousEnd) + '.',
                  { ...where, previousClipId: previous.id },
                );
              }
            }
          });
        }

        const unused = project.assets.filter((asset) => !used.has(asset.id));
        if (unused.length > 0) {
          report(
            'note',
            'unused-assets',
            unused.length + ' unused asset' + (unused.length === 1 ? '' : 's') + ' in the project.',
            { assets: unused.slice(0, 8).map((asset) => asset.path) },
          );
        }

        if (clipCount === 0) {
          report('note', 'empty-film', 'The film has no clips yet.', {});
        }

        const counts = { error: 0, warning: 0, note: 0 };
        for (const issue of issues) counts[issue.severity] += 1;
        const duration = project.tracks.reduce(
          (latest, track) => track.clips.reduce((end, clip) => Math.max(end, clip.start + clip.duration), latest),
          0,
        );
        const leader = project.tracks.reduce(
          (earliest, track) => track.clips.reduce((start, clip) => Math.min(start, clip.start), earliest),
          duration,
        );
        const issueCount = issues.length;
        const summary =
          issueCount === 0
            ? 'No timeline problems found across ' + clipCount + ' clips.'
            : counts.error + ' errors, ' + counts.warning + ' warnings and ' + counts.note + ' notes across ' + clipCount + ' clips.';

        return {
          ok: counts.error === 0,
          summary,
          film: {
            name: project.name,
            canvas: project.width + 'x' + project.height,
            fps: project.fps,
            duration: round(duration),
            leader: clipCount === 0 ? 0 : round(leader),
            tracks: project.tracks.length,
            clips: clipCount,
            assets: project.assets.length,
          },
          counts: { ...counts, issues: issueCount, total: clipCount },
          tracks,
          issues: issues.slice(0, MAX_ISSUES),
          unusedAssets: unused.slice(0, 20).map((asset) => ({ id: asset.id, kind: asset.kind, path: asset.path })),
          truncated: issueCount > MAX_ISSUES,
        };
      },
    },
  };
}
