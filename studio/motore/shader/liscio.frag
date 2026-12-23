#include materia
uniform float rough, grain, relief, scale;
void main() {
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec4 a = nz(vT * .35 * scale), b = nz(vT * 1.7 * scale);
  vec3 c = vC.rgb * vC.rgb * (1.0 + grain * ((a.g - .5) * .9 + (b.b - .5) * .9));
  N = bump(N, ((a.b - .5) * .6 + (b.b - .5) * .25) * relief / scale);
  put(c, vC.a, N, 0.0, rough);
}
