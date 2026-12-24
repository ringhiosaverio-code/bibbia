in vec3 in_pos; in vec3 in_nrm; in vec4 in_col; in vec3 in_tex; in vec4 in_par;
uniform vec4 onda[10];   // direzione x, y; ampiezza; lunghezza
uniform float mare;      // quanto è mosso
out vec3 vP; out vec3 vN; out vec4 vC; out vec3 vT; out vec4 vQ;
// acqua viva: somma di onde vere (Gerstner); in_col.a = quanto è profonda in quel punto (0 = riva)
void main() {
  vec3 p = in_pos;
  float k0 = mare * smoothstep(.0, .5, in_col.a);
  vec3 tx = vec3(1, 0, 0), ty = vec3(0, 1, 0);
  float crest = 0.0;
  for (int i = 0; i < 10; i++) {
    vec2 d = onda[i].xy; float A = onda[i].z * k0, l = onda[i].w;
    if (l <= 0.0) continue;
    float k = 6.28318 / l, w = sqrt(9.81 * k);
    float f = dot(d, in_pos.xy) * k - w * eye.w * .82 + float(i) * 1.7;
    float s = sin(f), c = cos(f), q = .78;
    p.xy += d * (A * q * c); p.z += A * s;
    tx += vec3(-d.x * d.x * q * k * A * s, -d.x * d.y * q * k * A * s, d.x * k * A * c);
    ty += vec3(-d.x * d.y * q * k * A * s, -d.y * d.y * q * k * A * s, d.y * k * A * c);
    crest += k * A * s;
  }
  vP = p; vN = normalize(cross(tx, ty) + in_nrm - vec3(0, 0, 1)); vC = vec4(in_col.rgb, in_col.a); vT = in_pos; vQ = vec4(crest, 0, 0, 0);
  gl_Position = VP * vec4(p, 1.0);
}
