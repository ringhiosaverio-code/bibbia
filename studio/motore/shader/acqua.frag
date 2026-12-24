#include materia
uniform vec3 fondo, basso;     // colore profondo e vicino alla riva
uniform float schiuma, fine;   // schiuma sulle creste, increspature
uniform vec4 scafi[9];         // tre barche: dal mondo alla barca
uniform vec4 misure[3];        // mezza lunghezza, mezza larghezza, altezza del bordo
bool dentro() {
  for (int i = 0; i < 3; i++) {
    vec4 m = misure[i];
    if (m.x <= 0.0) continue;
    vec4 p = vec4(vP, 1.0);
    vec3 q = vec3(dot(scafi[i * 3], p), dot(scafi[i * 3 + 1], p), dot(scafi[i * 3 + 2], p));
    float u = abs(q.x) / m.x;
    if (u >= 1.0 || q.z < 0.0) continue;
    float c = pow(clamp(1.0 - q.z / m.z, 0.0, 1.0), 1.18);
    if (abs(q.y) < pow(1.0 - pow(u, 2.6), .72) * m.y * pow(sqrt(1.0 - c * c), .82) - .012) return true;
  }
  return false;
}
void main() {
  if (dentro()) discard;
  vec3 N = normalize(vN);
  float dist = length(eye.xyz - vP);
  float t = eye.w;
  vec4 a = nf(vT.xy * .11 + vec2(t * .013, t * .009)), b = nf(vT.xy * .37 - vec2(t * .021, -t * .017)), c = nf(vT.xy * 1.3 + vec2(-t * .05, t * .035));
  float h = ((a.g - .5) * .10 + (b.g - .5) * .040 + (c.g - .5) * .012 * (1.0 - smoothstep(6.0, 30.0, dist))) * fine;
  N = bump(N, h);
  float dep = vC.a;
  vec3 col = mix(basso, fondo, smoothstep(.0, .85, dep));
  // schiuma: creste che si rompono e orlo della riva
  float f = smoothstep(.34, .62, vQ.x + (b.b - .5) * .7 + (c.b - .5) * .5) * schiuma;
  float sh = smoothstep(.16, .02, dep + (b.g - .5) * .14 + .03 * sin(t * .9 + a.r * 9.0)) * step(.001, 1.0 - dep);
  f = max(f, sh * smoothstep(.35, .55, c.g * .6 + b.b * .5) * smoothstep(.0, .12, schiuma));
  col = mix(col, vec3(.86, .92, .94), clamp(f, 0.0, 1.0) * .85);
  put(col, 1.0 - clamp(f, 0.0, 1.0) * .9, N, 8.0, .10 + .5 * clamp(f, 0.0, 1.0));
}
