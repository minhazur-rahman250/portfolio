// The same 16,516 dots draw every picture on the page. Each scene has a slot; the dots sit in it and fly to the next as you scroll.
const VERT = `#version 300 es
in vec2 aFrom, aTo; in vec3 aFromC, aToC; in vec2 aSeed;
uniform vec4 uA, uB; uniform vec2 uView, uMouse; uniform float uT, uTime, uSize, uPush, uIntro;
out vec3 vC;
float ease(float x) { return x < .5 ? 4. * x * x * x : 1. - pow(-2. * x + 2., 3.) / 2.; }
void main() {
  // Dots leave one after another, in the order they are stored, so the picture peels away.
  float order = float(gl_VertexID) / 16516.;
  float t = ease(clamp(uT * 1.75 - order * .6 - aSeed.x * .15, 0., 1.)), air = sin(t * 3.14159);
  vec2 a = uA.xy + aFrom * uA.zw, b = uB.xy + aTo * uB.zw, p = mix(a, b, t), dir = b - a;
  float turn = (aSeed.y - .5) * 2.2;
  p += vec2(-dir.y, dir.x) * air * turn * .22;
  p += air * 34. * vec2(sin(p.y * .012 + aSeed.x * 6.3), cos(p.x * .012 + aSeed.y * 6.3));
  p += .9 * vec2(sin(uTime * 1.1 + aSeed.x * 40.), cos(uTime * .9 + aSeed.y * 40.));
  // First load: rain from above, bottom of the picture first.
  float i = 1. - ease(clamp(uIntro * 1.8 - (1. - order) * .7 - aSeed.x * .1, 0., 1.));
  p += i * vec2((aSeed.x - .5) * uView.x * .7, -uView.y * (1.05 + aSeed.y * .5));
  vec2 m = p - uMouse; float d = length(m) + .001, reach = 95.;
  p += (m / d) * uPush * pow(max(0., 1. - d / reach), 2.) * 62.;
  gl_Position = vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., 0., 1.);
  gl_PointSize = uSize * mix(uA.z, uB.z, t) * (1. + air * .35);
  vC = mix(aFromC, aToC, t);
}`;
const FRAG = `#version 300 es
precision mediump float; in vec3 vC; out vec4 o;
void main() { float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .36, d); if (a < .01) discard; o = vec4(vC * a, a); }`;

export async function start(canvas: HTMLCanvasElement, base: string) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  });
  if (!gl) return null;
  const slots = [...document.querySelectorAll<HTMLElement>('[data-dots]')],
    names = slots.map((s) => s.dataset.dots!);
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link');
  gl.useProgram(prog);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindVertexArray(gl.createVertexArray());
  const u = Object.fromEntries(
      ['uA', 'uB', 'uView', 'uMouse', 'uT', 'uTime', 'uSize', 'uPush', 'uIntro'].map((n) => [
        n,
        gl.getUniformLocation(prog, n),
      ]),
    ),
    at = (n: string) => gl.getAttribLocation(prog, n);
  const buffers = new Map<string, WebGLBuffer>(),
    asked = new Map<string, Promise<void>>();
  let count = 0;
  const load = (n: string) => {
    if (!asked.has(n))
      asked.set(
        n,
        fetch(`${base}/dots/${n}.bin`)
          .then((r) => {
            if (!r.ok) throw new Error(`${n}: ${r.status}`);
            return r.arrayBuffer();
          })
          .then((data) => {
            const b = gl.createBuffer()!;
            gl.bindBuffer(gl.ARRAY_BUFFER, b);
            gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
            buffers.set(n, b);
            count = data.byteLength / 8;
            wake();
          }),
      );
    return asked.get(n)!;
  };
  const point = (n: string, pos: string, col: string) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.get(n)!);
    gl.enableVertexAttribArray(at(pos));
    gl.vertexAttribPointer(at(pos), 2, gl.UNSIGNED_SHORT, true, 8, 0);
    gl.enableVertexAttribArray(at(col));
    gl.vertexAttribPointer(at(col), 3, gl.UNSIGNED_BYTE, true, 8, 4);
  };

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let still = calm.matches,
    frame = 0,
    w = 0,
    h = 0,
    dpr = 1,
    begun = 0,
    last = 0,
    clock = 0,
    push = 0,
    wanted = 0,
    mouse = [-999, -999];
  let shown = 0; // where the flight is; follows the scroll with a little weight
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    wake();
  };
  /** 2.4 means: the reader is 40% of the way from the third slot to the fourth. */
  const place = () => {
    const mid = slots.map((s) => {
        const r = s.getBoundingClientRect();
        return r.top + r.height / 2;
      }),
      here = h / 2;
    if (here <= mid[0]!) return 0;
    for (let i = 0; i < mid.length - 1; i++)
      if (here < mid[i + 1]!) return i + (here - mid[i]!) / (mid[i + 1]! - mid[i]!);
    return mid.length - 1;
  };
  const box = (i: number) => {
    const r = slots[i]!.getBoundingClientRect(),
      s = Math.min(r.width, r.height);
    return [r.left + (r.width - s) / 2, r.top + (r.height - s) / 2, s, s] as const;
  };
  function draw(ms: number) {
    frame = 0;
    const dt = Math.min(0.05, (ms - last) / 1000 || 0);
    last = ms;
    const goal = place();
    shown = still ? goal : shown + (goal - shown) * (1 - Math.exp(-dt * 9));
    if (Math.abs(goal - shown) < 0.0005) shown = goal;
    let i = Math.min(Math.floor(shown), names.length - 2);
    const j = i + 1,
      part = shown - i;
    // On a phone the slots are far apart, so the flight waits until the next slot is close.
    const middle = (k: number) => {
        const r = slots[k]!.getBoundingClientRect();
        return r.top + r.height / 2;
      },
      gap = middle(j) - middle(i),
      span = Math.min(gap, h * 1.35);
    let t = 1 - Math.min(1, Math.max(0, ((1 - part) * gap - span * 0.24) / (span * 0.52)));
    if (still) t = Math.round(t);
    void load(names[i]!);
    if (shown > 0.02 || begun) void load(names[j]!);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    const a = names[i]!,
      ready = buffers.has(a),
      b = buffers.has(names[j]!) ? names[j]! : a;
    if (ready) {
      if (!begun) begun = ms;
      if (!still) clock += dt;
      push += (wanted - push) * (1 - Math.exp(-dt * 8));
      gl!.bindBuffer(gl!.ARRAY_BUFFER, seeds);
      gl!.enableVertexAttribArray(at('aSeed'));
      gl!.vertexAttribPointer(at('aSeed'), 2, gl!.FLOAT, false, 0, 0);
      point(a, 'aFrom', 'aFromC');
      point(b, 'aTo', 'aToC');
      gl!.uniform4fv(u.uA!, box(i));
      gl!.uniform4fv(u.uB!, box(b === a ? i : j));
      gl!.uniform2f(u.uView!, w, h);
      gl!.uniform2f(u.uMouse!, mouse[0]!, mouse[1]!);
      gl!.uniform1f(u.uT!, t);
      gl!.uniform1f(u.uTime!, clock);
      gl!.uniform1f(u.uSize!, dpr * 0.0072);
      gl!.uniform1f(u.uPush!, still ? 0 : push);
      gl!.uniform1f(u.uIntro!, still || skip ? 1 : Math.min(1, (ms - begun) / 2600));
      gl!.drawArrays(gl!.POINTS, 0, count);
      canvas.dataset.scene = t < 0.5 ? a : names[j]!;
      document.documentElement.classList.add('dots-on');
    }
    if (!still && !document.hidden) wake();
  }
  function wake() {
    frame ||= requestAnimationFrame(draw);
  }
  const skip = scrollY > innerHeight * 0.5;
  shown = 0;
  const seeds = gl.createBuffer()!;
  {
    const s = new Float32Array(16516 * 2);
    let x = 7;
    for (let k = 0; k < s.length; k++) {
      x = (x * 48271) % 2147483647;
      s[k] = x / 2147483647;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, seeds);
    gl.bufferData(gl.ARRAY_BUFFER, s, gl.STATIC_DRAW);
  }
  size();
  shown = place();
  await load(names[Math.min(Math.floor(shown), names.length - 1)]!);
  addEventListener('resize', size);
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
    wake();
  });
  addEventListener(
    'pointermove',
    (e) => {
      mouse = [e.clientX, e.clientY];
      wanted = 1;
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    wanted = 0;
  });
  addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse') wanted = 0;
  });
  addEventListener('pointercancel', () => {
    wanted = 0;
  });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    still = true;
    document.documentElement.classList.remove('dots-on');
    canvas.hidden = true;
  });
  setTimeout(() => new Set(names).forEach((n) => void load(n).catch(() => {})), 1500); // the rest, once the page has settled
  const pause = (on: boolean) => {
    still = on;
    last = performance.now();
    wake();
  };
  calm.addEventListener('change', () => pause(calm.matches));
  return { pause, isStill: () => still };
}
