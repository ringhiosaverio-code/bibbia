in vec2 u; in vec4 kc; flat in float tipo; flat in float fase; in vec3 wp;
out vec4 o;
uniform sampler3D T_noise; uniform sampler2D T_z;
float zlin(float z) { return 2.0 * clip.x * clip.y / (clip.y + clip.x - (z * 2.0 - 1.0) * (clip.y - clip.x)); }
void main() {
  float d = zlin(texelFetch(T_z, ivec2(gl_FragCoord.xy), 0).r), me = zlin(gl_FragCoord.z);
  float vis = smoothstep(.0, tipo == 1.0 ? .06 : .35, d - me);
  if (vis <= 0.0) discard;
  float t = eye.w, r = length(u);
  vec3 c = kc.rgb; float a = 0.0, k = 0.0;
  if (tipo == 0.0) { k = pow(max(0.0, 1.0 - r), 2.2); }                                    // alone
  else if (tipo == 1.0) {                                                                    // fiamma
    float y = u.y * .5 + .5;
    vec4 n = texture(T_noise, vec3(u.x * .22 + fase, y * .30 - t * .85, fase * 3.1 + t * .10)), m = texture(T_noise, vec3(u.x * .5 - fase, y * .7 - t * 1.6, fase));
    float x = u.x + (n.g - .5) * 1.5 * y + (m.g - .5) * .5 * y;
    float w = mix(.62, .02, pow(y, .85)) * smoothstep(.0, .10, y);
    float e = 1.0 - smoothstep(w * .35, w, abs(x));
    e *= smoothstep(1.0, .55, y + (n.b - .5) * .7);
    k = e;
    vec3 hot = mix(vec3(1.0, .30, .04), vec3(1.0, .72, .22), smoothstep(.25, .9, e)); hot = mix(hot, vec3(1.0, .93, .65), smoothstep(.75, 1.0, e) * (1.0 - y));
    c *= hot; a = e * .35;
  } else if (tipo == 2.0) {                                                                  // fumo, polvere, nuvola
    float n = texture(T_noise, vec3(u * .20 + fase, t * .035 + fase * 2.0)).r * .7 + texture(T_noise, vec3(u * .5 - fase, t * .06)).g * .3;
    float e = smoothstep(1.0, .15, r + (n - .5) * 1.3);
    a = e * kc.a * vis; o = vec4(c * a, a); return;
  } else if (tipo == 3.0) { k = smoothstep(1.0, .0, r); k *= k; }                            // scintilla
  else if (tipo == 4.0) {                                                                    // raggio di luce
    float y = u.y * .5 + .5;
    float n = .75 + .5 * (texture(T_noise, vec3(u.x * .3 + fase, t * .02, .3)).r - .5) + .5 * (texture(T_noise, vec3(u.x * .9, t * .03, fase)).g - .5);
    k = pow(max(0.0, 1.0 - abs(u.x)), 1.3) * smoothstep(.0, .25, y) * smoothstep(1.0, .75, y) * n;
  } else if (tipo == 5.0) {                                                                  // stella: punto con quattro raggi
    float g = pow(max(0.0, 1.0 - r), 3.0);
    float x = pow(max(0.0, 1.0 - abs(u.x)), 6.0) * smoothstep(.05, .0, abs(u.y)) + pow(max(0.0, 1.0 - abs(u.y)), 6.0) * smoothstep(.05, .0, abs(u.x));
    k = g * .8 + x * .7 + smoothstep(.12, .0, r) * 2.0;
  } else if (tipo == 6.0) { k = smoothstep(1.0, .2, abs(u.x)) * smoothstep(1.0, .6, abs(u.y)); a = .25 * k; }   // goccia di pioggia
  o = vec4(c * k * kc.a, a * kc.a) * vis;
}
