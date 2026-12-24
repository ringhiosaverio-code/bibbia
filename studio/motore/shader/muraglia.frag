#include materia
// parete d'acqua in piedi, con la sua luce: vT.x = metri lungo il muro, vT.y = da 0 (piede) a 1 (cresta)
uniform vec3 fondo, basso, chiaro;   // profondo, vicino alla luce, in cresta dove l'acqua è sottile
void main() {
  vec3 G = normalize(vN);
  if (!gl_FrontFacing) G = -G;
  float t = eye.w, a = vT.x, v = vT.y, dist = length(eye.xyz - vP);
  float fine = 1.0 - smoothstep(12.0, 46.0, dist), medio = 1.0 - smoothstep(30.0, 90.0, dist);
  // veli che scendono: rumore stirato dall'alto in basso
  vec4 g = nf(vec2(a * .050 + vT.z, v * .30 + t * .016)), s1 = nf(vec2(a * .15 + vT.z, v * .20 + t * .045));
  vec4 s2 = nf(vec2(a * .30 + vT.z, v * .34 + t * .10)), s3 = nf(vec2(a * .80 + vT.z, v * .80 + t * .22));
  vec3 N = bump(G, (s1.g - .5) * .22 * medio + (s2.g - .5) * .070 * medio + (s3.g - .5) * .014 * fine);
  vec3 V = normalize(eye.xyz - vP), L = sunD.xyz;
  vec3 col = mix(fondo, basso, smoothstep(.0, 1.0, v * .80 + (g.b - .5) * .9 + .06));
  col = mix(col, chiaro, smoothstep(.45, 1.0, v + (s1.b - .5) * .45) * .80 * (1.0 - smoothstep(.93, 1.0, v)));
  float r = smoothstep(.50, .72, s2.b * .60 + s3.g * .40) * medio;
  col = mix(col, mix(chiaro, vec3(.80, .93, .94), .5), r * (.20 + .28 * v));
  col = mix(col, fondo * 1.15, smoothstep(.93, 1.0, v) * .85);                       // dietro la cresta è già mare
  // schiuma: in cresta, dove si rompe e cola; ai piedi, dove ribolle
  float cola = .84 - .40 * smoothstep(.50, .78, s2.g) * smoothstep(.42, .62, s1.g);
  float c = smoothstep(.0, .12, v - cola) * smoothstep(.36, .56, s3.b * .40 + s2.b * .30 + s1.r * .22 + v * .10);
  c *= 1.0 - smoothstep(.90, .985, v + (s2.r - .5) * .12);
  float p = smoothstep(.0, .06, .070 + .11 * (s2.r - .5) + .018 * sin(t * 1.3 + a * .8) - v) * smoothstep(.30, .48, s3.g * .5 + s2.b * .5);
  float f = clamp(max(c, p), 0.0, 1.0) * .94;
  // luce: dal cielo, dal sole e, controluce, attraverso l'acqua
  float nl = dot(N, L), nv = max(0.0, dot(G, V)), sott = mix(.22, 1.0, smoothstep(.10, .95, v));
  float passa = (.34 * max(0.0, -nl) + .85 * pow(max(0.0, dot(-V, L)), 3.0)) * sott;
  vec3 amb = mix(dnC.rgb, upC.rgb, N.z * .35 + .65) * 1.12;
  vec3 body = col * (amb + sunC.rgb * (.20 + .55 * max(0.0, nl))) + mix(col, chiaro, .55) * sunC.rgb * passa;
  body = mix(body, mix(fogC.rgb, upC.rgb, .5), .02 + .22 * pow(1.0 - nv, 4.0));
  body += sunC.rgb * pow(max(0.0, dot(N, normalize(L + V))), 90.0) * .22 * (1.0 - f);
  vec3 bianco = vec3(.90, .955, .965) * (amb * .95 + sunC.rgb * (.22 + .55 * max(0.0, nl) + .20 * passa));
  put(mix(body, bianco, f) * .5, .125, G, 4.0, .5);
}
