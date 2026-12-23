in vec3 vP; in vec3 vN; in vec4 vC; in vec3 vT; in vec4 vQ;
layout(location = 0) out vec4 o0;
layout(location = 1) out vec4 o1;
uniform sampler3D T_noise;
uniform sampler2D T_flat;
vec4 nz(vec3 p) { return texture(T_noise, p); }
vec4 nf(vec2 p) { return texture(T_flat, p); }
// rilievo: piega la normale secondo la pendenza dell'altezza h (metri) sullo schermo
vec3 bump(vec3 N, float h) {
  vec3 dx = dFdx(vP), dy = dFdy(vP);
  vec3 r1 = cross(dy, N), r2 = cross(N, dx);
  float det = dot(dx, r1);
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  return normalize(abs(det) * N - g);
}
// colore (lineare), ombra propria, normale, classe (0 generico, 1 pelle, 2 occhio, 3 capelli, 4 luminoso, 5 stoffa, 6 foglie), ruvidità
void put(vec3 c, float ao, vec3 N, float cls, float rough) {
  o0 = vec4(sqrt(sat3(c)), ao);
  o1 = vec4(N, cls + clamp(rough, .02, .98));
}
