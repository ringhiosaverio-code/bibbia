in vec2 uv; out vec4 o;
uniform vec3 top, mid, low, glo, cl, cd, nad, sundir;
uniform float cover, stars, seed, disk, band;
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec3 p, int n) { float s = 0.0, a = .5; for (int i = 0; i < n; i++) { s += a * vn(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= .52; } return s; }
void main() {
  float az = (uv.x - .5) * 2.0 * PI, el = (uv.y - .5) * PI;
  vec3 d = vec3(cos(el) * cos(az), cos(el) * sin(az), sin(el));
  float z = d.z;
  vec3 c = mix(low, mid, smoothstep(.02, .26, z));
  c = mix(c, top, smoothstep(.20, .80, z));
  c = mix(c, nad, smoothstep(.0, -.10, z));
  float s = max(0.0, dot(d, sundir));
  float g = .06 * smoothstep(.55, .86, s) + .30 * smoothstep(.80, .985, s) + .55 * smoothstep(.95, 1.0, s);
  c = mix(c, glo, g * smoothstep(-.12, .02, z));
  if (z > .0) {
    // nuvole dipinte: masse larghe, pennellate ai bordi
    vec3 q = vec3(d.xy / (z + .16), seed);
    float n = fbm(q * vec3(.85, 1.25, 1.0) + fbm(q * 1.7, 3) * .55, 6);
    float a = smoothstep(.66 - cover * .42, .80 - cover * .36, n) * smoothstep(.015, .13, z);
    float l = fbm(q * 1.9 + vec3(sundir.xy * -.22, .0) + 3.0, 5);
    vec3 k = mix(cd, cl, smoothstep(.36, .62, l));
    k += glo * .45 * g * (1.0 - a * .5);
    // bordo acceso dal sole
    k += glo * smoothstep(.0, .5, a) * smoothstep(1.0, .5, a) * pow(s, 3.0) * .55;
    if (stars > 0.0) {
      vec3 u = d * 150.0, i = floor(u);
      float h = hash(i + 7.0);
      vec3 f = fract(u) - .5 - (vec3(hash(i), hash(i + 3.1), hash(i + 5.7)) - .5) * .6;
      float st = step(.955, h) * smoothstep(.22, .02, length(f)) * smoothstep(.02, .25, z);
      c += vec3(1.7, 1.8, 2.1) * st * stars * (.3 + 1.5 * fract(h * 91.7));
      c += band * vec3(.05, .06, .11) * smoothstep(.45, .75, fbm(d * 4.0 + 2.0, 5)) * exp(-pow(dot(d, normalize(vec3(.6, -.5, .45))) / .22, 2.0));
    }
    c = mix(c, k, a);
  }
  if (disk > 0.0) c += glo * disk * smoothstep(.99955, .99985, s) * 6.0;
  o = vec4(c, 1.0);
}
