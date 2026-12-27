export const MAP_STYLES = {
  'visa-free': { fill: '#a8d7b6', symbol: '✓' },
  eta: { fill: '#c4ddef', symbol: '◇' },
  'visa-on-arrival': { fill: '#f1dba5', symbol: '↓' },
  evisa: { fill: '#dcd4f2', symbol: 'E' },
  'prior-visa': { fill: '#efc2b4', symbol: 'V' },
  conditional: { fill: '#f6e8bc', symbol: '!' },
  unknown: { fill: '#e1e5e3', symbol: '?' },
  local: { fill: '#d6e8e4', symbol: '–' },
};

const LABEL_SHIFTS = [0, 1, -1, 2, -2, 3, -3];
const LABEL_OFFSETS = LABEL_SHIFTS.flatMap((dx) => LABEL_SHIFTS.map((dy) => [dx, dy]));

function validPoint(point) {
  return Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1]) &&
    Math.abs(point[0]) <= 180 && Math.abs(point[1]) <= 90;
}

export function prepareMap(geojson, destinations) {
  if (geojson?.type !== 'FeatureCollection' || !Array.isArray(geojson.features)) return [];
  const validCodes = new Set(destinations.map(({ code }) => code));
  const features = new Map();
  for (const feature of geojson.features) {
    const code = feature?.properties?.code;
    if (!validCodes.has(code)) continue;
    const { type, coordinates } = feature.geometry ?? {};
    let polygons = [];
    if (type === 'Polygon') polygons = [coordinates];
    else if (type === 'MultiPolygon' && Array.isArray(coordinates)) polygons = coordinates;
    const rings = polygons.flatMap((polygon) => {
      if (!Array.isArray(polygon) || !polygon.length) return [];
      const validRing = (ring) => Array.isArray(ring) && ring.length >= 4 && ring.every(validPoint);
      return validRing(polygon[0]) ? polygon.filter(validRing) : [];
    });
    if (!rings.length) continue;
    const firstRing = rings[0];
    const label = validPoint(feature.properties.label) ? feature.properties.label : [0, 1].map((axis) => (
      firstRing.reduce((sum, point) => sum + point[axis], 0) / firstRing.length
    ));
    const existing = features.get(code);
    if (existing) existing.rings.push(...rings);
    else features.set(code, { code, rings, label });
  }
  return [...features.values()];
}

function getBounds(features) {
  const bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const { rings } of features) {
    for (const ring of rings) {
      for (const [x, y] of ring) {
        bounds.minX = Math.min(bounds.minX, x);
        bounds.minY = Math.min(bounds.minY, y);
        bounds.maxX = Math.max(bounds.maxX, x);
        bounds.maxY = Math.max(bounds.maxY, y);
      }
    }
  }
  return bounds;
}

export function connectMap(canvas, onPick) {
  const context = canvas.getContext('2d');
  let features = [];
  let bounds;
  let entries;
  let selected;
  let hitAreas;

  function paint() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!context || !width || !height || !features.length) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.fillStyle = '#eef6f3';
    context.fillRect(0, 0, width, height);
    context.strokeStyle = '#dbeae5';
    context.lineWidth = 1;
    context.beginPath();
    for (let x = width / 2 % 28; x < width; x += 28) {
      context.moveTo(x, 0);
      context.lineTo(x, height);
    }
    for (let y = height / 2 % 28; y < height; y += 28) {
      context.moveTo(0, y);
      context.lineTo(width, y);
    }
    context.stroke();

    const { minX, minY, maxX, maxY } = bounds;
    const padding = Math.min(width, height) * 0.10;
    const scale = Math.min((width - 2 * padding) / Math.max(maxX - minX, 1),
      (height - 2 * padding) / Math.max(maxY - minY, 1));
    const project = ([x, y]) => [width / 2 + (x - (minX + maxX) / 2) * scale,
      height / 2 - (y - (minY + maxY) / 2) * scale];
    context.lineJoin = 'round';
    const shapes = features.map((feature) => {
      const path = new Path2D();
      for (const ring of feature.rings) {
        path.moveTo(...project(ring[0]));
        for (const point of ring.slice(1)) path.lineTo(...project(point));
        path.closePath();
      }
      return { ...feature, path, category: entries?.get(feature.code)?.category };
    });
    for (const { code, path, category } of shapes) {
      context.fillStyle = MAP_STYLES[category]?.fill ?? '#e3ebe7';
      context.strokeStyle = selected === code ? '#18483a' : category ? '#547067' : '#b4c4bd';
      context.lineWidth = selected === code ? 2.5 : 1;
      context.fill(path, 'evenodd');
      context.stroke(path);
    }
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const fontSize = width < 420 ? 11 : 14;
    const labelHeight = fontSize + 6;
    context.font = `600 ${fontSize}px system-ui, sans-serif`;
    const labels = [];
    for (const { code, label, category } of shapes) {
      if (!category) continue;
      const text = `${code} · ${MAP_STYLES[category].symbol}`;
      const labelWidth = context.measureText(text).width + 8;
      const [anchorX, anchorY] = project(label);
      const anchorLeft = Math.max(0, Math.min(anchorX - labelWidth / 2, width - labelWidth));
      const anchorTop = Math.max(0, Math.min(anchorY - labelHeight / 2, height - labelHeight));
      const horizontalStep = labelWidth / 2;
      const candidates = LABEL_OFFSETS.map(([dx, dy]) => ({
        left: anchorLeft + dx * horizontalStep,
        top: anchorTop + dy * labelHeight,
        distance: (dx * horizontalStep) ** 2 + (dy * labelHeight) ** 2,
      })).sort((a, b) => a.distance - b.distance);
      const position = candidates.find(({ left, top }) => (
        left >= 0 && left + labelWidth <= width && top >= 0 && top + labelHeight <= height && labels.every((other) => (
          top >= other.top + labelHeight || top + labelHeight <= other.top ||
          left >= other.left + other.width || left + labelWidth <= other.left
        ))
      ));
      if (!position) continue;
      const { left, top } = position;
      labels.push({ code, left, top, width: labelWidth, text, anchorX, anchorY,
        displaced: left !== anchorLeft || top !== anchorTop });
    }
    context.strokeStyle = '#547067';
    context.lineWidth = 1;
    for (const { left, top, width, anchorX, anchorY, displaced } of labels) {
      if (!displaced) continue;
      context.beginPath();
      context.moveTo(anchorX, anchorY);
      context.lineTo(left + width / 2, top + labelHeight / 2);
      context.stroke();
    }
    for (const { left, top, width, text, displaced } of labels) {
      if (displaced) {
        context.fillStyle = '#eef6f3';
        context.fillRect(left, top, width, labelHeight);
      }
      context.fillStyle = '#183d32';
      context.fillText(text, left + width / 2, top + labelHeight / 2);
    }
    hitAreas = { labels, paths: shapes.filter(({ category }) => category), width, height, labelHeight };
  }

  function hit(event) {
    if (!hitAreas) return undefined;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - canvas.clientLeft;
    const y = event.clientY - rect.top - canvas.clientTop;
    const label = hitAreas.labels.find(({ left, top, width }) => (
      x >= left && x < left + width && y >= top && y < top + hitAreas.labelHeight
    ));
    return label ?? hitAreas.paths.find(({ path }) => context.isPointInPath(path,
      x * canvas.width / hitAreas.width, y * canvas.height / hitAreas.height, 'evenodd'));
  }

  canvas.addEventListener('pointermove', (event) => { canvas.style.cursor = hit(event) ? 'pointer' : 'default'; });
  canvas.addEventListener('click', (event) => {
    const area = hit(event);
    if (area) onPick(area.code);
  });
  const observer = new ResizeObserver(paint);
  observer.observe(canvas);

  return (nextFeatures, nextEntries, nextSelection) => {
    if (features !== nextFeatures) {
      features = nextFeatures;
      bounds = getBounds(features);
      hitAreas = undefined;
    }
    entries = nextEntries;
    selected = nextSelection;
    paint();
  };
}
