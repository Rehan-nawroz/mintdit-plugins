const MAX_ISSUES = 50;
const EPSILON = 0.01;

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
      checkAudio(input = {}) {
        const project = api.project.read();
        const minVolume = Math.min(1, Math.max(0, Number(input?.minVolume ?? 0.25)));
        const gapSeconds = Math.min(60, Math.max(0.5, Number(input?.gapSeconds ?? 5)));
        const assets = new Map(project.assets.map((asset) => [asset.id, asset]));
        const issues = [];
        const tracks = [];
        let clips = 0;
        let silent = 0;
        let quiet = 0;
        let gaps = 0;

        const report = (severity, code, message, extra = {}) => {
          issues.push({ severity, code, message, ...extra });
        };

        const audioTracks = project.tracks.filter((track) => track.kind === 'audio');

        for (const track of audioTracks) {
          const ordered = [...track.clips].sort((left, right) => left.start - right.start);
          const end = ordered.reduce((latest, clip) => Math.max(latest, clip.start + clip.duration), 0);
          const volumes = ordered.map((clip) => clip.volume);
          clips += ordered.length;
          tracks.push({
            id: track.id,
            name: track.name,
            clips: ordered.length,
            end: round(end),
            muted: track.muted,
            hidden: track.hidden,
            locked: track.locked,
            peak: volumes.length === 0 ? null : Math.max(...volumes),
            average:
              volumes.length === 0 ? null : round(volumes.reduce((sum, value) => sum + value, 0) / volumes.length),
          });

          if (track.muted) {
            report('warning', 'track-muted', label(track) + ' is muted; nothing on it will be heard.', {
              trackId: track.id,
              track: label(track),
            });
          }

          if (track.locked) {
            report('note', 'track-locked', label(track) + ' is locked, so edits will skip it.', {
              trackId: track.id,
              track: label(track),
            });
          }

          ordered.forEach((clip, index) => {
            const where = {
              trackId: track.id,
              track: label(track),
              clipId: clip.id,
              at: clock(clip.start),
            };

            if (clip.assetId === null) {
              report('warning', 'empty-audio', 'Audio clip at ' + clock(clip.start) + ' has no source asset.', where);
            } else {
              const asset = assets.get(clip.assetId);
              if (asset === undefined) {
                report('error', 'missing-asset', 'Audio clip points at asset ' + clip.assetId + ', which is not in the project.', where);
              } else {
                if (asset.kind === 'image') {
                  report('error', 'wrong-asset-kind', 'Audio clip uses an image asset: ' + asset.path + '.', where);
                }
                if (asset.duration !== null && asset.duration > 0) {
                  const sourceEnd = clip.in + clip.duration * clip.speed;
                  if (sourceEnd > asset.duration + EPSILON) {
                    report(
                      'warning',
                      'source-overrun',
                      'Clip reads to ' +
                        round(sourceEnd) +
                        ' s of a ' +
                        round(asset.duration) +
                        ' s source; the tail may be silent.',
                      { ...where, assetId: asset.id },
                    );
                  }
                }
              }
            }

            if (clip.volume === 0) {
              silent += 1;
              report('warning', 'clip-silent', 'Clip at ' + clock(clip.start) + ' is at zero volume.', where);
            } else if (clip.volume < minVolume) {
              quiet += 1;
              report(
                'note',
                'clip-quiet',
                'Clip at ' + clock(clip.start) + ' is at ' + Math.round(clip.volume * 100) + '%.',
                where,
              );
            }

            if (clip.fadeIn + clip.fadeOut > clip.duration + EPSILON) {
              report(
                'error',
                'fades-too-long',
                'Fades last ' + round(clip.fadeIn + clip.fadeOut) + ' s on a ' + round(clip.duration) + ' s clip.',
                where,
              );
            }

            if (index > 0) {
              const previous = ordered[index - 1];
              const gap = clip.start - (previous.start + previous.duration);
              if (gap >= gapSeconds - EPSILON) {
                gaps += 1;
                report(
                  'note',
                  'silence-gap',
                  round(gap) + ' s of silence after ' + clock(previous.start + previous.duration) + '.',
                  { ...where, previousClipId: previous.id },
                );
              }
            }
          });
        }

        const counts = { error: 0, warning: 0, note: 0 };
        for (const issue of issues) counts[issue.severity] += 1;
        const duration = project.tracks.reduce(
          (latest, track) => track.clips.reduce((end, clip) => Math.max(end, clip.start + clip.duration), latest),
          0,
        );
        const summary =
          audioTracks.length === 0
            ? 'No audio tracks in the film.'
            : clips === 0
              ? 'Audio tracks are present but hold no clips.'
              : counts.error + ' errors, ' + counts.warning + ' warnings and ' + counts.note + ' notes across ' + clips + ' audio clips.';

        return {
          ok: counts.error === 0,
          summary,
          film: {
            name: project.name,
            duration: round(duration),
            audioTracks: audioTracks.length,
            audioClips: clips,
          },
          counts: {
            ...counts,
            issues: issues.length,
            tracks: audioTracks.length,
            clips,
            silent,
            quiet,
            gaps,
          },
          tracks,
          issues: issues.slice(0, MAX_ISSUES),
          truncated: issues.length > MAX_ISSUES,
        };
      },
    },
  };
}
