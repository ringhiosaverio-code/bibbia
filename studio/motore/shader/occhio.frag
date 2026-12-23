#include materia
uniform vec3 iris;      // colore dell'iride
uniform float R;        // raggio del globo
// vT = punto nelle coordinate dell'occhio (guarda verso -y)
void main() {
  vec3 N = normalize(vN);
  float r = length(vT.xz) / R;
  float an = atan(vT.z, vT.x);
  float ray = .5 + .5 * sin(an * 23.0 + sin(an * 7.0) * 2.0);
  vec3 white = vec3(.70, .645, .60);
  vec3 ir = iris * (.75 + 1.0 * smoothstep(.20, .48, r) * (.65 + .35 * ray));
  ir = mix(ir, iris * .28, smoothstep(.47, .585, r));
  // luce che attraversa l'iride dal basso
  ir *= 1.0 + .9 * smoothstep(.10, -.42, vT.z / R) * smoothstep(.20, .34, r);
  vec3 c = vT.y < 0.0 ? mix(ir, white, smoothstep(.575, .625, r)) : white;
  c = mix(vec3(.006, .004, .003), c, vT.y < 0.0 ? smoothstep(.235, .28, r) : 1.0);
  // bordo rosato e ombra della palpebra
  c = mix(c, vec3(.46, .25, .20), smoothstep(.86, 1.0, r) * .35);
  float lid = 1.0 - .52 * smoothstep(.10, .62, vT.z / R);
  put(c, lid * vC.a, N, 2.0, .08);
}
