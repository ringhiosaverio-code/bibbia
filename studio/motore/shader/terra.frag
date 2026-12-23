#include materia
uniform vec3 c0, c1, c2;   // fondo, chiazze, sentiero
uniform vec4 pth;          // sentiero: x0, inclinazione, larghezza, forza
uniform float scale, ripple, rough, pang;
void main() {
  vec3 N = normalize(vN);
  float dist = length(eye.xyz - vP);
  vec4 a = nf(vP.xy * .0067 * scale), b = nf(vP.xy * .047 * scale + .37), d = nf(vP.xy * .23 * scale + .11);
  float k = smoothstep(.40, .62, a.g * .55 + b.g * .30 + d.g * .15);
  vec3 c = mix(c0, c1, k);
  if (pth.w > 0.0) {
    vec2 w = vec2(vP.x * cos(pang) + vP.y * sin(pang), vP.y * cos(pang) - vP.x * sin(pang));
    float x = w.x - pth.x - pth.y * w.y - .8 * (a.r - .5) * 2.0 - sin(w.y * .22) * .7;
    float p = 1.0 - smoothstep(pth.z * .6, pth.z, abs(x) + (b.g - .5) * 1.1);
    c = mix(c, c2 * (.88 + .3 * d.g), p * pth.w);
  }
  c *= .80 + .26 * b.b + .20 * d.g;
  float far = 1.0 - smoothstep(6.0, 26.0, dist);
  // sassolini
  float peb = smoothstep(.68, .74, d.b) * far;
  c = mix(c, c * 1.35 + .02, peb * .6);
  float h = (b.g - .5) * .05 + (d.g - .5) * .022 * far + peb * .010;
  if (ripple > 0.0) h += sin((vP.x * .8 + vP.y * 1.9 + (a.g - .5) * 9.0 + (b.g - .5) * 2.2) * 6.0) * .006 * ripple * far;
  N = bump(N, h);
  c = mix(c, c * .55, misc.w * (.5 + .5 * smoothstep(.45, .6, b.g)));
  put(c, vC.a, N, 0.0, rough - .5 * misc.w);
}
