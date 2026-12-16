/**
 * Raking light over a photograph, in WebGL.
 * The relief is rebuilt from the ink in the photo (darker, bluer = deeper), so a lamp held low
 * beside the sheet throws the stroke into shadow and light. It illustrates the principle of a
 * raking-light exam; it is not a measurement of the real paper.
 */

export interface Trace {
  key: string;
  /** position on the photo, 0–1 */
  x: number;
  y: number;
  /** direction the light must come from to show it, radians (0 = right, π/2 = below, -π/2 = above) */
  from: number;
}

export interface Lamp {
  x: number;
  y: number;
}

/** True when the lamp lights this trace from its side, close enough to throw a shadow. */
export function lightsTrace(lamp: Lamp, trace: Trace): boolean {
  const angle = Math.atan2(lamp.y - trace.y, lamp.x - trace.x);
  let diff = Math.abs(angle - trace.from);
  if (diff > Math.PI) diff = 2 * Math.PI - diff;
  return diff < 0.6 && Math.hypot(lamp.x - trace.x, lamp.y - trace.y) < 0.75;
}

export type LightSide = "esquerda" | "cima" | "direita" | "baixo";

/** Which side of the sheet the light comes from, as seen from its centre. */
export function sideOf(lamp: Lamp): LightSide {
  const a = Math.atan2(lamp.y - 0.5, lamp.x - 0.5);
  if (Math.abs(a) > (3 * Math.PI) / 4) return "esquerda";
  if (a < -Math.PI / 4) return "cima";
  if (Math.abs(a) < Math.PI / 4) return "direita";
  return "baixo";
}

const VERTEX = `attribute vec2 p; varying vec2 uv;
void main(){ uv = p * .5 + .5; uv.y = 1. - uv.y; gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `precision highp float;
varying vec2 uv;
uniform sampler2D img;
uniform vec2 px;
uniform vec2 lamp;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float ink(vec2 q){ vec3 c = texture2D(img, q).rgb; float lum = dot(c, vec3(.333));
  return clamp(max((c.b - (c.r + c.g) * .5) - .05, 0.) * 3.2 + max(.82 - lum, 0.) * 2.4, 0., 1.); }
float height(vec2 q){
  float s = ink(q) * 4.;
  s += (ink(q + vec2(px.x, 0.)) + ink(q - vec2(px.x, 0.)) + ink(q + vec2(0., px.y)) + ink(q - vec2(0., px.y))) * 2.;
  s += ink(q + px) + ink(q - px) + ink(q + vec2(px.x, -px.y)) + ink(q + vec2(-px.x, px.y));
  return -s / 16. + (noise(q * 260.) * .6 + noise(q * 700.) * .4) * .012;
}
void main(){
  vec2 e = px * 1.5;
  float hl = height(uv - vec2(e.x, 0.)), hr = height(uv + vec2(e.x, 0.));
  float hd = height(uv + vec2(0., e.y)), hu = height(uv - vec2(0., e.y));
  vec3 n = normalize(vec3((hl - hr) * 22., (hd - hu) * 22., 1.));
  vec3 L = vec3(lamp, .09) - vec3(uv, 0.);
  float dist = length(L.xy);
  float diff = max(dot(n, normalize(L)), 0.);
  float fall = 1. / (1. + dist * dist * 9.);
  vec3 base = texture2D(img, uv).rgb;
  vec3 col = base * vec3(.86, .93, 1.) * diff * fall * 2.9 + base * vec3(.04, .06, .12);
  gl_FragColor = vec4(pow(col, vec3(.95)), 1.);
}`;

export interface RakingLight {
  setLamp: (lamp: Lamp) => void;
  resize: () => void;
  dispose: () => void;
}

/** Returns null when WebGL is unavailable, so the caller can show the photographs instead. */
export function createRakingLight(canvas: HTMLCanvasElement, image: HTMLImageElement): RakingLight | null {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  gl.uniform2f(gl.getUniformLocation(program, "px"), 1 / image.naturalWidth, 1 / image.naturalHeight);
  const uLamp = gl.getUniformLocation(program, "lamp");
  let lamp: Lamp = { x: 0.1, y: 0.5 };

  const draw = () => {
    gl.uniform2f(uLamp, lamp.x, lamp.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    draw();
  };

  return {
    setLamp(next) {
      lamp = next;
      draw();
    },
    resize,
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
