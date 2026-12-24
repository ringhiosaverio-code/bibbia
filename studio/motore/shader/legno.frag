#include materia
uniform float rough, scale;
// vT.x corre lungo la vena
void main() {
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 q = vT * scale;
  vec4 w = nz(q * vec3(.10, .55, .55) + .2);
  vec4 f = nz(q * vec3(.16, 2.6, 2.6) + w.r * .35);
  vec3 c = vC.rgb * vC.rgb;
  float g = (f.g - .5) * 1.5 + (f.b - .5) * 1.1;
  c *= .92 + .55 * g + (w.g - .5) * .55;
  c = mix(c, c * vec3(.42, .36, .32), smoothstep(.60, .74, f.g) * .32);
  N = bump(N, g * .0045 * (1.0 - .6 * misc.w) / scale);
  put(c * (1.0 - .22 * misc.w), vC.a, N, 0.0, mix(rough, .97, misc.w));   // sotto la pioggia: più scuro, senza riflessi a strisce
}
