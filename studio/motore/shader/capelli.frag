#include materia
uniform vec3 dark, light;
uniform float streak, gloss;
// vT = (posizione attraverso la ciocca -1..1, lungo 0..1, numero della ciocca)
void main() {
  vec3 dx = dFdx(vP), dy = dFdy(vP);
  float ux = dFdx(vT.x), uy = dFdy(vT.x), wx = dFdx(vT.y), wy = dFdy(vT.y);
  vec3 T = normalize((dx * uy - dy * ux) * sign(wx * uy - wy * ux) + 1e-9);
  vec3 N = normalize(vN);
  vec3 V = normalize(eye.xyz - vP);
  if (dot(N, V) < 0.0) N = -N;
  float id = vT.z;
  float s = nf(vec2(vT.x * .040 * streak + id * 7.37, vT.y * .035 + id * 3.11)).b;
  float s2 = nf(vec2(vT.x * .11 * streak + id * 5.77, vT.y * .06 + id)).b;
  float k = sat1((s - .5) * 1.9 + (s2 - .5) * 1.2 + .42 + (fract(id * 7.13) - .5) * .42);
  vec3 c = mix(dark, light, k);
  c *= mix(.52, 1.0, smoothstep(.0, .38, vT.y)) * (1.0 - .35 * vT.x * vT.x);
  c = mix(c, vec3(lum(c)) * 1.5 + .10, vQ.w * step(.60, fract(id * 3.77)));
  // riflesso dipinto lungo la ciocca
  vec3 L = shadeC.w > .5 ? normalize(spotP.xyz - vP) : sunD.xyz;
  vec3 H = normalize(L + V);
  float th = dot(T, H), sp = pow(sqrt(max(0.0, 1.0 - th * th)), 46.0) * (.35 + 1.1 * k);
  c += (light * 1.0 + .010) * sp * gloss;
  vec3 X = cross(T, N);
  N = normalize(N + X * vT.x * .30);
  put(c, vC.a, N, 3.0, .55);
}
