const MAX_ISSUES = 40;

function channel(hex) {
  return [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
}

function luminance(hex) {
  const [red, green, blue] = channel(hex).map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first, second) {
  const left = luminance(first);
  const right = luminance(second);
  return (Math.max(left, right) + 0.05) / (Math.min(left, right) + 0.05);
}

function clock(seconds) {
  const whole = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(whole / 60);
  return `${minutes}:${String(whole % 60).padStart(2, '0')}`;
}

function rank(counts) {
  return [...counts.entries()]
    .sort((left, right) => right[1] - left[1])
    .map(([value, count]) => ({ value, count }));
}

export function activate(api) {
  return {
    handlers: {
      auditTypography() {
        const project = api.project.read();
        const issues = [];
        const fonts = new Map();
        const sizes = new Map();
        let layers = 0;
        const minimumSize = Math.max(16, Math.round(project.height * 0.03));

        for (const track of project.tracks) {
          if (track.hidden) continue;
          for (const clip of track.clips) {
            if (clip.text === null) continue;
            const text = { ...(track.caption ?? {}), ...clip.text };
            const value = typeof text.value === 'string' ? text.value.trim() : '';
            if (value === '') continue;

            layers += 1;
            const size = Math.round(text.fontSize);
            const family = text.fontFamily;
            fonts.set(family, (fonts.get(family) ?? 0) + 1);
            sizes.set(size, (sizes.get(size) ?? 0) + 1);

            const where = {
              clipId: clip.id,
              track: track.name || track.kind,
              at: clock(clip.start),
            };
            const report = (severity, message) => issues.push({ ...where, severity, message });

            if (size < minimumSize) {
              report('warning', `Text is ${size}px; ${minimumSize}px is the comfortable minimum at this canvas height.`);
            }

            const lines = value.split(/\r?\n/);
            const longest = Math.max(...lines.map((line) => line.length));
            if (longest > 72 && lines.length === 1) {
              report('warning', `The line is ${longest} characters long. Break it into shorter lines.`);
            }

            const backdrop = text.box && text.boxOpacity >= 0.8 ? text.boxColor : project.background;
            const ratio = contrast(text.color, backdrop);
            if (ratio < 4.5 && (!text.box || text.outlineWidth < 1)) {
              report('warning', `Text contrast is ${ratio.toFixed(1)}:1 against its backdrop. Aim for at least 4.5:1.`);
            }

            const x = clip.text.x ?? 0.5;
            const y = clip.text.y ?? 0.5;
            if (clip.text.x !== undefined && (x < 0.06 || x > 0.94)) {
              report('note', 'Text sits close to the left or right edge of the frame.');
            }
            if (clip.text.y !== undefined && (y < 0.06 || y > 0.94)) {
              report('note', 'Text sits close to the top or bottom edge of the frame.');
            }

            if (text.uppercase && value.length > 64) {
              report('note', 'An all-caps line this long is slower to read. Consider sentence case.');
            }
          }
        }

        const summary =
          layers === 0
            ? 'No text layers to audit.'
            : issues.length === 0
              ? `${layers} text ${layers === 1 ? 'layer looks' : 'layers look'} consistent.`
              : `${issues.length} ${issues.length === 1 ? 'issue' : 'issues'} across ${layers} text ${layers === 1 ? 'layer' : 'layers'}.`;

        return {
          summary,
          film: project.name,
          canvas: { width: project.width, height: project.height },
          layers,
          minimumSize,
          fonts: rank(fonts),
          sizes: rank(sizes),
          issueCount: issues.length,
          issues: issues.slice(0, MAX_ISSUES),
          truncated: issues.length > MAX_ISSUES,
        };
      },
    },
  };
}
