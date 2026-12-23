#include materia
void main() {
  vec3 N = normalize(vN);
  vec4 b = nz(vT * 9.0);
  vec3 c = vC.rgb * vC.rgb;
  c *= .97 + .06 * b.r;
  c = mix(c, c * vec3(1.10, .93, .90), smoothstep(.45, .70, b.g) * .35);
  N = bump(N, (b.g - .5) * .00022);
  put(c, vC.a, N, 1.0, .50 - .10 * vQ.x);
}
