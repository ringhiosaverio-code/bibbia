#include materia
uniform float rough;
void main() {
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec4 b = nz(vT * 2.1);
  N = bump(N, (b.g - .5) * .0016);
  vec3 V = normalize(eye.xyz - vP), R = reflect(-V, N);
  // riflesso disegnato: fascia chiara all'orizzonte, scuro sopra e sotto
  float s = smoothstep(-.35, .10, R.z) * (1.0 - .55 * smoothstep(.15, .75, R.z));
  vec3 c = vC.rgb * vC.rgb * (.30 + 1.05 * s) * (.85 + .3 * b.b);
  put(c, vC.a, N, 7.0, rough);
}
