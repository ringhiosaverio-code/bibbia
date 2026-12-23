in vec2 uv; out vec3 o;
uniform sampler2D T_src; uniform sampler2D T_z; uniform sampler2D T_b0; uniform sampler2D T_b1; uniform sampler2D T_b2; uniform sampler2D T_b3; uniform sampler2D T_dof;
uniform float exposure, sat, glow, vignette, contrast, lift, dofk, focusD, focusA, fade;
uniform vec3 tint;
float zlin(float z) { return 2.0 * clip.x * clip.y / (clip.y + clip.x - (z * 2.0 - 1.0) * (clip.y - clip.x)); }
// resa da pellicola (AgX, approssimata con una formula): i colori accesi sbiadiscono con dolcezza invece di bruciare
vec3 tone(vec3 v) {
  const mat3 I = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
  const mat3 O = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116);
  v = I * v;
  v = clamp((log2(max(v, vec3(1e-6))) + 12.47393) / 16.5, 0.0, 1.0);
  vec3 x2 = v * v, x4 = x2 * x2;
  v = 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + .4298 * x2 + .1191 * v - .00232;
  v = pow(max(v, 0.0), vec3(1.18)) * 1.03;
  float l = lum(v);
  v = l + (v - l) * 1.22;
  return clamp(O * v, 0.0, 1.0);
}
void main() {
  // riduzione morbida dal disegno grande, limitando i punti accesi (niente bordi seghettati)
  vec2 e = size.zw;
  vec3 s = vec3(0.0); float w = 0.0;
  for (int i = 0; i < 5; i++) {
    vec2 q = i == 0 ? vec2(0.0) : vec2(i < 3 ? .72 : -.72, (i & 1) == 1 ? .42 : -.42) * (i < 3 ? vec2(1.0) : vec2(1.0));
    vec3 c = texture(T_src, uv + q * e).rgb;
    float k = (i == 0 ? 1.4 : 1.0) / (1.0 + lum(c) * .8);
    s += c * k; w += k;
  }
  vec3 x = s / w;
  if (dofk > .5) {
    vec4 q = texture(T_dof, uv);
    float z = zlin(texture(T_z, uv).r);
    float c = z > focusD ? focusA * (z - focusD) / z : focusA * (focusD - z) / z * .5;
    x = mix(x, q.rgb, smoothstep(.55, 1.8, c));
  }
  vec3 g = texture(T_b0, uv).rgb * .34 + texture(T_b1, uv).rgb * .28 + texture(T_b2, uv).rgb * .22 + texture(T_b3, uv).rgb * .16;
  x += g * glow * 4.0;
  vec2 v = (uv - .5) * vec2(1.0, .8) / .64;
  x *= 1.0 - vignette * pow(min(length(v), 1.2), 2.4);
  x *= exp2(exposure) * tint;
  x = .18 * pow(max(x, 0.0) / .18, vec3(contrast));
  float l = lum(x);
  x = max(vec3(l) + (x - l) * sat, 0.0);
  o = tone(x) * (1.0 - lift) + lift;
  o *= fade;
}
