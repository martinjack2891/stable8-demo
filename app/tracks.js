/* Course diagrams for the festival cards. Schematic only: direction, circuit and race route. */
const TRACKS = {
  Kempton: {
    name: 'Kempton',
    hand: 'Right-handed',
    circF: 13,
    circLabel: 'Jumps circuit about 1m 5f',
    surfaceLabel: 'Turf · jumps',
    loop: [[250, 48], [300, 56], [318, 96], [292, 138], [220, 150], [140, 146], [78, 120], [70, 78], [108, 52], [176, 46]],
    center: [196, 98],
  },
  Leopardstown: {
    name: 'Leopardstown',
    hand: 'Left-handed',
    circF: 14,
    circLabel: 'Oval about 1m 6f, uphill finish',
    surfaceLabel: 'Turf',
    loop: [[268, 146], [316, 132], [324, 92], [292, 52], [214, 44], [132, 50], [76, 82], [84, 128], [150, 146], [214, 148]],
    center: [200, 96],
  },
  Aintree: {
    name: 'Aintree',
    hand: 'Left-handed',
    circF: 12,
    circLabel: 'Mildmay course, sharp and left-handed',
    surfaceLabel: 'Turf · jumps',
    loop: [[262, 144], [312, 128], [318, 86], [286, 50], [200, 46], [118, 54], [72, 90], [86, 132], [154, 146], [214, 146]],
    center: [198, 96],
  },
  FontwellHurdle: {
    name: 'Fontwell',
    hand: 'Left-handed',
    circF: 8,
    circLabel: 'Hurdle course, oval about 1 mile',
    surfaceLabel: 'Turf · hurdles',
    loop: [[250, 144], [300, 130], [312, 94], [286, 56], [214, 46], [140, 52], [86, 84], [92, 126], [154, 146], [206, 146]],
    center: [198, 96],
  },
  FontwellChase: {
    name: 'Fontwell',
    hand: 'Figure of eight',
    circF: 8,
    circLabel: 'Chase course, figure of eight',
    surfaceLabel: 'Turf · chase',
    figureEight: true,
    loop: [[250, 144], [300, 128], [308, 92], [270, 70], [214, 96], [168, 70], [120, 92], [128, 128], [176, 146], [214, 146]],
    center: [214, 108],
  },
  Lingfield: {
    name: 'Lingfield',
    hand: 'Left-handed',
    circF: 10,
    circLabel: 'Polytrack about 1m 2f, sharp',
    surfaceLabel: 'Polytrack',
    loop: [[266, 146], [314, 134], [322, 92], [294, 54], [218, 46], [136, 52], [82, 82], [98, 128], [158, 144], [214, 146]],
    center: [204, 96],
  },
  'Market Rasen': {
    name: 'Market Rasen',
    hand: 'Right-handed',
    circF: 10,
    circLabel: 'Right-handed about 1m 2f, undulating',
    surfaceLabel: 'Turf · jumps',
    loop: [[252, 50], [302, 60], [316, 98], [290, 136], [220, 148], [134, 150], [76, 128], [66, 86], [98, 56], [176, 50]],
    center: [192, 100],
  },
  Wetherby: {
    name: 'Wetherby',
    hand: 'Left-handed',
    circF: 12,
    circLabel: 'Left-handed about 1m 4f',
    surfaceLabel: 'Turf',
    loop: [[266, 146], [314, 134], [322, 92], [294, 54], [218, 46], [136, 52], [82, 82], [98, 128], [158, 144], [214, 146]],
    center: [204, 96],
  },
  Wincanton: {
    name: 'Wincanton',
    hand: 'Right-handed',
    circF: 11,
    circLabel: 'Right-handed about 1m 3f',
    surfaceLabel: 'Turf · jumps',
    loop: [[258, 50], [304, 54], [314, 96], [302, 140], [240, 150], [130, 150], [72, 138], [62, 96], [74, 54], [158, 50]],
    center: [190, 100],
  },
  Wolverhampton: {
    name: 'Wolverhampton',
    hand: 'Left-handed',
    circF: 8,
    circLabel: 'Tapeta oval about 1 mile',
    surfaceLabel: 'All-weather',
    loop: [[246, 144], [286, 134], [298, 96], [282, 58], [226, 48], [140, 48], [88, 60], [74, 96], [94, 134], [172, 144]],
    center: [186, 94],
  },
  'Down Royal': {
    name: 'Down Royal',
    hand: 'Right-handed',
    circF: 15,
    circLabel: 'Right-handed, just under 2 miles, uphill finish',
    surfaceLabel: 'Turf',
    loop: [[258, 50], [308, 58], [320, 98], [300, 140], [230, 152], [130, 150], [68, 128], [60, 86], [92, 54], [176, 48]],
    center: [192, 100],
  },
  Limerick: {
    name: 'Limerick',
    hand: 'Right-handed',
    circF: 11,
    circLabel: 'Right-handed oval about 11 furlongs',
    surfaceLabel: 'Turf',
    loop: [[252, 50], [302, 60], [316, 98], [290, 136], [220, 148], [134, 150], [76, 128], [66, 86], [98, 56], [176, 50]],
    center: [192, 100],
  },
  Hereford: {
    name: 'Hereford',
    hand: 'Right-handed',
    circF: 12,
    circLabel: 'Right-handed, about 1 mile 4 furlongs',
    surfaceLabel: 'Turf · jumps',
    loop: [[258, 50], [304, 54], [314, 96], [302, 140], [240, 150], [130, 150], [72, 138], [62, 96], [74, 54], [158, 50]],
    center: [190, 100],
  },
};

function trackFor(meeting, race) {
  if (meeting === 'Fontwell') {
    return /chase/i.test(race.name || '') ? TRACKS.FontwellChase : TRACKS.FontwellHurdle;
  }
  return TRACKS[meeting] || null;
}

function trackYards(distance) {
  const raw = String(distance || '').toLowerCase().replace('½', '.5');
  const m = raw.match(/(?:(\d+(?:\.\d+)?)\s*m)?\s*(?:(\d+(?:\.\d+)?)\s*f)?\s*(?:(\d+)\s*y)?/);
  if (!m) return null;
  const yards = Math.round(Number(m[1] || 0) * 1760 + Number(m[2] || 0) * 220 + Number(m[3] || 0));
  return yards || null;
}

function sampleLoop(loop, steps) {
  const pts = [];
  for (let i = 0; i < loop.length; i += 1) {
    const a = loop[i];
    const b = loop[(i + 1) % loop.length];
    for (let s = 0; s < steps; s += 1) {
      const t = s / steps;
      pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return pts;
}

function pointAt(pts, frac) {
  const i = Math.max(0, Math.min(pts.length - 1, Math.round(frac * (pts.length - 1))));
  const p = pts[i];
  const n = pts[(i + 1) % pts.length];
  const ang = Math.atan2(n[1] - p[1], n[0] - p[0]) * 180 / Math.PI;
  return { x: p[0], y: p[1], ang };
}

function pathFrom(pts, startFrac, endFrac) {
  const a = Math.round(startFrac * (pts.length - 1));
  const b = Math.round(endFrac * (pts.length - 1));
  let d = '';
  for (let i = a; i <= b; i += 1) {
    const p = pts[i];
    d += `${i === a ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  }
  return d;
}

function trackMapHTML(meeting, race) {
  const course = trackFor(meeting, race);
  if (!course) {
    return `<div class="map"><p class="meta">No course diagram is held for ${esc(meeting)}.</p></div>`;
  }
  const pts = sampleLoop(course.loop, 12);
  const loopD = course.figureEight
    ? 'M180,96 C180,52 96,48 78,78 C60,110 96,150 140,146 C176,142 180,118 180,96 C180,52 264,48 282,78 C300,110 264,150 220,146 C184,142 180,118 180,96'
    : pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('') + 'Z';
  const yards = race.tripYards || trackYards(race.distance) || 0;
  const distF = yards ? yards / 220 : course.circF;
  const laps = distF / course.circF;
  const fullLaps = Math.floor(laps);
  let rem = laps - fullLaps;
  if (rem < 0.06) rem = 0.06;
  if (rem > 0.96) rem = 0.96;
  const startFrac = 1 - rem;
  const start = pointAt(pts, startFrac);
  const finish = pointAt(pts, 0);
  const route = course.figureEight ? loopD : pathFrom(pts, startFrac, 1);
  const routeNote = fullLaps >= 1
    ? `${laps.toFixed(2)} circuits of the diagram`
    : `${Math.round(rem * 100)}% of the circuit on the diagram`;
  return `<div class="map">
    <div class="row"><strong>${esc(course.name)}</strong><span class="meta">${esc(course.hand)}</span></div>
    <p class="meta">${esc(course.surfaceLabel)} · ${esc(course.circLabel)}</p>
    <svg class="map-svg" viewBox="0 0 360 188" role="img" aria-label="${esc(course.name)} course diagram for the ${esc(race.time)}">
      <path d="${loopD}" fill="#0f1c16" stroke="#2a3858" stroke-width="1"/>
      <path d="${loopD}" fill="none" stroke="#3f4d6d" stroke-width="12" stroke-linejoin="round"/>
      <path d="${loopD}" fill="none" stroke="#1a2744" stroke-width="8" stroke-linejoin="round"/>
      ${fullLaps >= 1 ? `<path d="${loopD}" fill="none" stroke="#d4a62a" stroke-opacity="0.35" stroke-width="6"/>` : ''}
      <path d="${route}" fill="none" stroke="#f1cf6b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="${course.center[0]}" y="${course.center[1]}" text-anchor="middle" font-size="12" font-weight="700" fill="#a3adc2">${esc(course.name.toUpperCase())}</text>
      <circle cx="${start.x.toFixed(1)}" cy="${start.y.toFixed(1)}" r="5" fill="#1f7a45" stroke="#f5eede" stroke-width="1.4"/>
      <text x="${start.x.toFixed(1)}" y="${(start.y - 10).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="800" fill="#ecfdf5">START</text>
      <circle cx="${finish.x.toFixed(1)}" cy="${finish.y.toFixed(1)}" r="4.5" fill="#f5eede"/>
      <text x="${finish.x.toFixed(1)}" y="${(finish.y + 16).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="800" fill="#f5eede">FINISH</text>
    </svg>
    <p class="meta">${esc(race.time)} · ${esc(race.distance)} · ${esc(routeNote)}. Course diagram, not a surveyed plan.</p>
  </div>`;
}
