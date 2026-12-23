// dove si trova lo stesso punto nel fotogramma prima, adesso e in quello dopo
uniform mat4 V0, V1, V2;
uniform vec3 T;
out vec4 c0; out vec4 c2;
#if defined(CIELO)
in vec2 in_q;
uniform mat4 I1;
void main() {
  vec4 a = I1 * vec4(in_q, 1.0, 1.0), b = I1 * vec4(in_q, .9, 1.0);
  vec4 d = vec4(normalize(a.xyz / a.w - b.xyz / b.w), 0.0);
  // la direzione cresce in proporzione, così fra un angolo e l'altro resta esatta
  vec4 q = V1 * d;
  d /= q.w;
  c0 = V0 * d; c2 = V2 * d;
  gl_Position = vec4(in_q, 1.0, 1.0);
}
#else
#if defined(ONDE)
in vec3 in_pos; in vec4 in_col;
uniform vec4 onda[10]; uniform float mare;
vec4 dove(float t) {
  vec3 p = in_pos;
  float k0 = mare * smoothstep(.0, .5, in_col.a);
  if (k0 > 0.0) for (int i = 0; i < 10; i++) {
    vec2 d = onda[i].xy; float A = onda[i].z * k0, k = 6.28318 / onda[i].w;
    float f = dot(d, in_pos.xy) * k - sqrt(9.81 * k) * t * .82 + float(i) * 1.7;
    p.xy += d * (A * .78 * cos(f)); p.z += A * sin(f);
  }
  return vec4(p, 1.0);
}
#define A0 dove(T.x)
#define A1 dove(T.y)
#define A2 dove(T.z)
#elif defined(MOSSE)
in vec3 in_pos; in vec4 a0, a1, a2, b0, b1, b2, d0, d1, d2;
#define Q vec4(in_pos, 1.0)
#define A0 vec4(dot(a0, Q), dot(a1, Q), dot(a2, Q), 1.0)
#define A1 vec4(dot(b0, Q), dot(b1, Q), dot(b2, Q), 1.0)
#define A2 vec4(dot(d0, Q), dot(d1, Q), dot(d2, Q), 1.0)
#elif defined(COPIE)
in vec3 in_pos; in vec4 in_m0; in vec4 in_m1; in vec4 in_m2; in vec4 in_tint;
vec4 dove(vec3 p, float t) {
  if (in_tint.w > 0.0) {
    float w = sin(t * 1.7 + p.x * .7 + p.y * .9) + .5 * sin(t * 3.1 + p.x * 1.9);
    p.xy += vec2(.8, .45) * w * in_pos.z * in_tint.w * .035;
  }
  return vec4(p, 1.0);
}
#define A0 dove(X, T.x)
#define A1 dove(X, T.y)
#define A2 dove(X, T.z)
#else
in vec3 p0; in vec3 p1; in vec3 p2;
#define A0 vec4(p0, 1.0)
#define A1 vec4(p1, 1.0)
#define A2 vec4(p2, 1.0)
#endif
void main() {
#if defined(COPIE) && !defined(MOSSE)
  vec4 h = vec4(in_pos, 1.0);
  vec3 X = vec3(dot(in_m0, h), dot(in_m1, h), dot(in_m2, h));
#endif
  c0 = V0 * A0; c2 = V2 * A2;
  gl_Position = V1 * A1;
}
#endif
