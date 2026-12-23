#include materia
uniform vec3 base;        // tinta
uniform vec3 band;        // colore delle fasce o del bordo
uniform vec4 pat;         // tipo (0 unita, 1 bordo, 2 righe verticali di colori, 3 righe orizzontali, 4 tela ruvida, 5 scaglie), passo, larghezza, usura
uniform vec3 s1, s2, s3;  // altri colori delle righe
// vT = coordinate a riposo; vQ.x = distanza dall'orlo (metri * 10), vQ.y = sporco
void main() {
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec2 q2 = vec2(vT.x + vT.y * .73, vT.z);
  vec4 big = nf(q2 * vec2(.40, .33) + .13);
  float warp = nf(q2 * vec2(2.3, .10)).b, weft = nf(q2 * vec2(.10, 2.1) + .31).b;
  float th = warp + weft - 1.0;
  vec3 c = base;
  float hem = vQ.x * .1;
  int k = int(pat.x + .5);
  if (k == 1) c = mix(c, band, smoothstep(pat.z + .004, pat.z, abs(hem - pat.y)));
  if (k == 2) {
    float a = atan(vT.x, -vT.y + .02) / pat.y + big.r * .25;
    float f = fract(a), i = mod(floor(a), 5.0);
    vec3 q = i < 1.0 ? band : i < 2.0 ? s1 : i < 3.0 ? s2 : i < 4.0 ? s3 : base;
    c = mix(base * .8, q, smoothstep(.0, .06, f) * smoothstep(1.0, .94, f));
  }
  if (k == 3) {
    float f = abs(fract(vT.z / pat.y) - .5);
    c = mix(c, band, smoothstep(pat.z + .02, pat.z, f));
  }
  if (k == 5) {
    vec2 q = vec2(atan(vT.x, -vT.y + .02) * 5.2, vT.z * 26.0);
    q.x += .5 * mod(floor(q.y), 2.0);
    vec2 f = fract(q) - vec2(.5, .0);
    float d = length(f * vec2(1.1, .9));
    c *= .55 + .75 * smoothstep(1.02, .45, d);
    N = bump(N, -.004 * smoothstep(.2, 1.0, d));
  }
  c *= .84 + .30 * big.g + .30 * th;
  c *= 1.0 + (big.b - .5) * .22;
  // orlo cucito e bordo consumato
  float sew = smoothstep(.0145, .0125, hem) * smoothstep(.0095, .0115, hem);
  c *= 1.0 - .34 * sew;
  c *= .90 + .10 * smoothstep(.0, .012, hem);
  // polvere in basso
  c = mix(c, vec3(.34, .25, .16), vQ.y * (.35 + .9 * (big.g - .3)));
  float fold = nf(q2 * vec2(1.15, .42) + .4).g;
  float h = (fold - .5) * .010 * pat.w + th * .0009 + sew * -.0008;
  N = bump(N, h);
  put(c, vC.a, N, 5.0, .90);
}
