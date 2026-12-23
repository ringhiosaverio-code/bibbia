in vec2 in_q; in vec4 in_c; in vec4 in_s; in vec4 in_k;
// in_c: centro, tipo; in_s: larghezza, altezza, rotazione, fase; in_k: colore, forza (alfa)
out vec2 u; out vec4 kc; flat out float tipo; flat out float fase; out vec3 wp;
void main() {
  vec3 R = vec3(VW[0][0], VW[1][0], VW[2][0]), U = vec3(VW[0][1], VW[1][1], VW[2][1]);
  tipo = floor(in_c.w + .5);
  if (tipo == 1.0 || tipo == 4.0) { U = vec3(0, 0, 1); R = normalize(vec3(R.xy, 0.0)); }       // fiamme e raggi stanno dritti
  float c = cos(in_s.z), s = sin(in_s.z);
  vec2 q = in_q * in_s.xy * .5;
  q = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
  if (tipo == 1.0) q.y += in_s.y * .5;
  wp = in_c.xyz + R * q.x + U * q.y;
  u = in_q; kc = in_k; fase = in_s.w;
  gl_Position = VP * vec4(wp, 1.0);
}
