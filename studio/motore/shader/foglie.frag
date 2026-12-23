#include materia
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(eye.xyz - vP);
  if (dot(N, V) < 0.0) N = -N;
  vec4 a = nz(vP * .23), b = nz(vP * 1.3);
  vec3 c = vC.rgb * vC.rgb;
  c *= .74 + .30 * a.g + .28 * b.g;
  c = mix(c, c * vec3(1.35, 1.15, .62), smoothstep(.5, .75, a.b) * .45);
  put(c, vC.a, N, 6.0, .75);
}
