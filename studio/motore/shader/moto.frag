// il colore di ogni punto si prende dai due fotogrammi disegnati, dove quel punto si trovava davvero
in vec4 c0; in vec4 c2; out vec3 o;
uniform sampler2D T_c0, T_c2, T_d0, T_d2;
uniform float quando;
float visto(vec2 u, vec2 d, float z) {
  if (u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0) return 0.0;
#ifdef CIELO
  return step(900.0, d.y) * mix(.05, 1.0, step(900.0, d.x));
#else
  float t = .010 * z + .012;
  if (z < d.x - t || z > d.y + t) return 0.0;
  return mix(.05, 1.0, smoothstep(z - 3.0 * t, z - t, d.x));          // se accanto c'è qualcosa di più vicino il colore è sporco
#endif
}
void main() {
  vec2 a = c0.xy / c0.w * .5 + .5, b = c2.xy / c2.w * .5 + .5;
  float wa = (visto(a, textureLod(T_d0, a, 0.0).xy, c0.w) + .001) * (1.0 - quando);
  float wb = (visto(b, textureLod(T_d2, b, 0.0).xy, c2.w) + .001) * quando;
  o = (textureLod(T_c0, a, 0.0).rgb * wa + textureLod(T_c2, b, 0.0).rgb * wb) / (wa + wb);
}
