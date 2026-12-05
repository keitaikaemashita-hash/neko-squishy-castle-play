import { FIELD, VIEW } from './worlds.js?v=22';

// Expand rather than stretch the camera. Use the same logical viewport for
// drawing, hit-testing and the minimap. Legacy desktop/phone layout can keep VIEW.
export function viewFor(boxWidth, boxHeight, expand) {
  if (!expand || !(boxWidth > 0 && boxHeight > 0)) return VIEW;
  const aspect = boxWidth / boxHeight;
  const w = Math.max(900, 920 * aspect);
  const h = w / aspect;
  const fit = Math.min(1, FIELD.width / w, FIELD.height / h);
  return { width: w * fit, height: h * fit };
}

export function fitView(width, height, view) {
  const scale = Math.min(width / view.width, height / view.height);
  return { scale, x: (width - view.width * scale) / 2, y: (height - view.height * scale) / 2 };
}

export function backingFor(width, height, view, dpr, compactPixels) {
  const {scale} = fitView(width, height, view);
  const budget = compactPixels ? Math.sqrt(1_600_000 / (view.width * view.height)) : Infinity;
  const pixels = Math.min(scale * dpr, 2.25, budget);
  return { width: Math.max(1, Math.floor(view.width * pixels)), height: Math.max(1, Math.floor(view.height * pixels)) };
}

export function worldPoint(bounds, view, camera, clientX, clientY) {
  const {scale,x:left,y:top} = fitView(bounds.width, bounds.height, view);
  if (!(scale > 0)) return null;
  const x = (clientX - bounds.left - left) / scale, y = (clientY - bounds.top - top) / scale;
  if (x < 0 || y < 0 || x > view.width || y > view.height) return null;
  return { x: x + camera.x, y: y + camera.y };
}
