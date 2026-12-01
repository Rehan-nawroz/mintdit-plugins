const MAX_SHOTS = 200;

function round(value, places = 3) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

function clock(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60);
  return minutes + ':' + String(whole % 60).padStart(2, '0');
}

function trackLabel(track) {
  return track.name || track.kind;
}

export function activate(api) {
  return {
    handlers: {
      buildCallSheet(input = {}) {
        const project = api.project.read();
        const assets = new Map(project.assets.map((asset) => [asset.id, asset]));
        const usage = new Map();
        const shots = [];
        const captions = [];
        const audio = [];
        const tracks = [];
        let clipCount = 0;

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

          for (const clip of clips) {
            const asset = clip.assetId === null ? undefined : assets.get(clip.assetId);
            if (asset !== undefined) usage.set(asset.id, (usage.get(asset.id) ?? 0) + 1);

            if (track.kind === 'video') {
              shots.push({
                clipId: clip.id,
                trackId: track.id,
                track: trackLabel(track),
                start: round(clip.start),
                end: round(clip.start + clip.duration),
                duration: round(clip.duration),
                sourceIn: round(clip.in),
                speed: clip.speed,
                look: clip.look === 'none' ? null : clip.look,
                hidden: track.hidden,
                source:
                  asset === undefined
                    ? null
                    : {
                        id: asset.id,
                        kind: asset.kind,
                        path: asset.path,
                        duration: asset.duration,
                        width: asset.width,
                        height: asset.height,
                      },
              });
            }

            if (track.kind === 'caption' && clip.text !== null) {
              captions.push({
                clipId: clip.id,
                track: trackLabel(track),
                start: round(clip.start),
                end: round(clip.start + clip.duration),
                text: clip.text.value,
              });
            }

            if (track.kind === 'audio') {
              audio.push({
                clipId: clip.id,
                track: trackLabel(track),
                start: round(clip.start),
                duration: round(clip.duration),
                volume: clip.volume,
                muted: track.muted,
                source: asset === undefined ? null : asset.path,
              });
            }
          }
        }

        shots.sort((left, right) => left.start - right.start || left.clipId.localeCompare(right.clipId));
        captions.sort((left, right) => left.start - right.start);
        audio.sort((left, right) => left.start - right.start);

        const limit = Math.min(MAX_SHOTS, Math.max(1, Number(input?.shotLimit ?? 100)));
        const duration = project.tracks.reduce(
          (latest, track) => track.clips.reduce((end, clip) => Math.max(end, clip.start + clip.duration), latest),
          0,
        );
        const leader = clipCount === 0 ? 0 : Math.min(...project.tracks.flatMap((track) => track.clips.map((clip) => clip.start)));
        const assetRows = project.assets.map((asset) => ({
          id: asset.id,
          kind: asset.kind,
          path: asset.path,
          duration: asset.duration,
          width: asset.width,
          height: asset.height,
          hasAudio: asset.hasAudio,
          uses: usage.get(asset.id) ?? 0,
        }));
        const unused = assetRows.filter((asset) => asset.uses === 0);
        const quiet = audio.filter((clip) => clip.muted || clip.volume === 0);
        const shotSummary = shots
          .slice(0, limit)
          .map((shot) => clock(shot.start) + '  ' + (shot.source?.path ?? 'text') + '  ' + shot.duration + 's');

        return {
          ok: true,
          summary:
            project.name +
            ': ' +
            round(duration) +
            ' s, ' +
            shots.length +
            ' picture clip' +
            (shots.length === 1 ? '' : 's') +
            ', ' +
            captions.length +
            ' caption' +
            (captions.length === 1 ? '' : 's') +
            ', ' +
            assetRows.length +
            ' asset' +
            (assetRows.length === 1 ? '' : 's') +
            '.',
          film: {
            id: project.id,
            name: project.name,
            canvas: project.width + 'x' + project.height,
            fps: project.fps,
            background: project.background,
            duration: round(duration),
            leader: round(leader),
            startsAt: clock(leader),
            endsAt: clock(duration),
            revision: project.revision,
            tracks: project.tracks.length,
            clips: clipCount,
            assets: project.assets.length,
          },
          tracks,
          shots: shots.slice(0, limit),
          shotsTruncated: shots.length > limit,
          shotCount: shots.length,
          shotLines: shotSummary,
          captions: {
            count: captions.length,
            tracks: [...new Set(captions.map((caption) => caption.track))],
            first: captions[0] ?? null,
            last: captions[captions.length - 1] ?? null,
            samples: captions.slice(0, 5),
          },
          audio: {
            clips: audio.length,
            tracks: [...new Set(audio.map((clip) => clip.track))],
            quietClips: quiet.length,
            peakVolume: audio.length === 0 ? null : Math.max(...audio.map((clip) => clip.volume)),
          },
          assets: assetRows,
          unusedAssets: unused,
          warnings: [
            ...(unused.length === 0 ? [] : [unused.length + ' asset' + (unused.length === 1 ? ' is' : 's are') + ' unused.']),
            ...(quiet.length === 0 ? [] : [quiet.length + ' audio clip' + (quiet.length === 1 ? ' is' : 's are') + ' silent or muted.']),
          ],
        };
      },
    },
  };
}
