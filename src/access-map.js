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

function placeLabel(anchor, size, viewport, labels) {
  const { width, height } = size;
  const maxLeft = viewport.width - width;
  const maxTop = viewport.height - height;
  // Use whole CSS pixels so labels that touch do not overlap because of rounding.
  const left = Math.max(0, Math.min(Math.round(anchor[0] - width / 2), maxLeft));
  const top = Math.max(0, Math.min(Math.round(anchor[1] - height / 2), maxTop));
  const rows = new Set([top, 0, maxTop, ...labels.flatMap((label) => [label.top - height, label.top + height])]);
  let closest;
  let bestDistance = Infinity;

  // A closest free rectangle can sit on the anchor or along the edge of an existing label.
  for (const y of rows) {
    const verticalDistance = (y - top) ** 2;
    if (y < 0 || y > maxTop || verticalDistance >= bestDistance) continue;
    const obstacles = labels.filter((label) => y < label.top + height && y + height > label.top);
    const columns = new Set([left, 0, maxLeft, ...obstacles.flatMap((label) => [label.left - width, label.left + label.width])]);
    for (const x of columns) {
      const distance = verticalDistance + (x - left) ** 2;
      if (x < 0 || x > maxLeft || distance >= bestDistance ||
        obstacles.some((label) => x < label.left + label.width && x + width > label.left)) continue;
      closest = { left: x, top: y, displaced: x !== left || y !== top };
      bestDistance = distance;
    }
  }
  return closest;
}

function layoutLabels(labels, viewport, height, columns) {
  const positioned = [];
  for (const label of labels) {
    const position = placeLabel([label.anchorX, label.anchorY], { width: label.width, height }, viewport, positioned);
    if (position) positioned.push({ ...label, ...position });
  }
  if (positioned.length === labels.length) return positioned;

  // Closely spaced destinations can leave gaps too small for later labels.
  const rows = Math.floor(viewport.height / height);
  if (columns * rows < labels.length) return positioned;

  const cellWidth = viewport.width / columns;
  const cellHeight = viewport.height / rows;
  const centers = Array.from({ length: columns * rows }, (_, index) => [
    (index % columns + 0.5) * cellWidth,
    (Math.floor(index / columns) + 0.5) * cellHeight,
  ]);
  return labels.map((label) => {
    let nearest = 0;
    let bestDistance = Infinity;
    for (const [index, [x, y]] of centers.entries()) {
      const distance = (x - label.anchorX) ** 2 + (y - label.anchorY) ** 2;
      if (distance >= bestDistance) continue;
      nearest = index;
      bestDistance = distance;
    }
    const [[x, y]] = centers.splice(nearest, 1);
    return { ...label, left: x - label.width / 2, top: y - height / 2, displaced: true };
  });
}

export function connectMap(canvas, onPick) {
  const context = canvas.getContext('2d');
  let features = [];
  let bounds;
  let entries;
  let selected;
  let hitAreas;

  function paint() {
    const width = canvas.clientWidth;
    if (!context || !width || !features.length) return;

    const fontSize = width < 420 ? 11 : 14;
    const font = `600 ${fontSize}px system-ui, sans-serif`;
    const labelHeight = fontSize + 6;
    context.font = font;
    const labelsToPlace = features.flatMap(({ code, label }) => {
      const category = entries?.get(code)?.category;
      if (!category) return [];
      const text = `${code} · ${MAP_STYLES[category].symbol}`;
      return [{ code, label, width: Math.ceil(context.measureText(text).width) + 8, text }];
    });
    const widestLabel = Math.max(1, ...labelsToPlace.map(({ width }) => width));
    const columns = Math.floor(width / widestLabel);
    const labelRows = columns ? Math.ceil(labelsToPlace.length / columns) : 0;
    // Leave enough space for the fallback grid at the current viewport width.
    const borderHeight = canvas.offsetHeight - canvas.clientHeight;
    canvas.style.setProperty('--map-label-min-height', `${labelRows * labelHeight + borderHeight}px`);

    const height = canvas.clientHeight;
    if (!height) return;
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
    context.font = font;
    const labelAnchors = labelsToPlace.map(({ code, label, width, text }) => {
      const [anchorX, anchorY] = project(label);
      return { code, width, text, anchorX, anchorY };
    });
    const labels = layoutLabels(labelAnchors, { width, height }, labelHeight, columns);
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
