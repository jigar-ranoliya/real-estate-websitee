// Picks a light or full rendering path. Force with ?quality=low or ?quality=high.
function detect() {
  const q = new URLSearchParams(location.search).get('quality');
  if (q) return q === 'low';
  try {
    const gl = document.createElement('canvas').getContext('webgl2'), e = gl.getExtension('WEBGL_debug_renderer_info');
    const n = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; gl.getExtension('WEBGL_lose_context')?.loseContext();
    if (/swiftshader|llvmpipe|basic render/i.test(n)) return true;
    if (/intel/i.test(n) && !/arc|iris\(?r?\)? ?xe/i.test(n)) return true;
  } catch { return true; }
  return matchMedia('(pointer: coarse)').matches || innerWidth < 820;
}
export const LOW = detect();
