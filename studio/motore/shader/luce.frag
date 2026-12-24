in vec2 uv; out vec4 o;
uniform sampler2D T_g0; uniform sampler2D T_g1; uniform sampler2D T_z; uniform sampler2D T_ao; uniform sampler2D T_sky;
uniform sampler2DShadow T_sh0; uniform sampler2DShadow T_sh1;
vec3 pos(vec2 u, float z) { vec4 p = iVP * vec4(vec3(u, z) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
float zlin(float z) { return 2.0 * clip.x * clip.y / (clip.y + clip.x - (z * 2.0 - 1.0) * (clip.y - clip.x)); }
vec3 sky(vec3 d, float l) { return textureLod(T_sky, vec2(atan(d.y, d.x) / (2.0 * PI) + .5 + misc.x, asin(clamp(d.z, -1.0, 1.0)) / PI + .5), l).rgb * spotP.w; }
float pcf(sampler2DShadow s, vec3 q, float e) {
  if (q.x <= .002 || q.y <= .002 || q.x >= .998 || q.y >= .998 || q.z >= 1.0) return 1.0;
  float a = texture(s, q);
  a += texture(s, q + vec3(e, e * .4, 0)) + texture(s, q + vec3(-e, -e * .4, 0)) + texture(s, q + vec3(-e * .4, e, 0)) + texture(s, q + vec3(e * .4, -e, 0));
  return a * .2;
}
float toon(float d, float soft) { return mix(d, smoothstep(.02, .50, d) * (.80 + .20 * d), soft); }
void main() {
  float z = textureLod(T_z, uv, 0.0).r;
  vec4 far4 = iVP * vec4(uv * 2.0 - 1.0, 1.0, 1.0);
  vec3 dir = normalize(far4.xyz / far4.w - eye.xyz);
  float glow = pow(max(0.0, dot(dir, sunD.xyz)), 7.0);
  if (z >= 1.0) {
    vec3 c = sky(dir, 0.0) * (1.0 + clip.w * 2.2);
    o = vec4(c, 1.0);
    return;
  }
  ivec2 ip = ivec2(gl_FragCoord.xy);
  vec4 A = texelFetch(T_g0, ip, 0), B = texelFetch(T_g1, ip, 0);
  vec3 P = pos(uv, z), N = normalize(B.xyz), V = eye.xyz - P;
  float dist = length(V);
  V /= dist;
  vec3 alb = A.rgb * A.rgb;
  float cls = floor(B.w), rough = B.w - cls;
  vec3 col;
  // ombra di contatto, riportata a piena grandezza senza uscire dai contorni
  ivec2 h = ivec2((gl_FragCoord.xy - .5) * .5 - .25);
  float ao = 0.0, wa = 1e-4;
  for (int i = 0; i < 4; i++) {
    vec2 q = texelFetch(T_ao, h + ivec2(i & 1, i >> 1), 0).xy;
    float w = 1.0 / (.002 + abs(q.y - dist) / dist);
    ao += q.x * w; wa += w;
  }
  ao = mix(1.0, ao / wa, upC.w);
  if (cls > 3.5 && cls < 4.5) {
    col = alb * A.a * 16.0;
  } else if (cls > 7.5) {
    // acqua: riflette il cielo di striscio, lascia vedere il suo colore dall'alto, brilla verso la luce
    vec3 L = sunD.xyz, R = reflect(-V, N);
    R.z = abs(R.z) + .02;
    vec4 q0 = SH0 * vec4(P + vec3(0, 0, .02), 1.0), q1 = SH1 * vec4(P + vec3(0, 0, .02), 1.0);
    q0.xyz = q0.xyz / q0.w * .5 + .5; q1.xyz = q1.xyz / q1.w * .5 + .5;
    float sh = shadeC.w > .5 ? 1.0 : min(pcf(T_sh0, q0.xyz, 2.5 / 2048.0), pcf(T_sh1, q1.xyz, 2.0 / 3072.0));
    float nv = max(0.0, dot(N, V)), fr = .025 + .80 * pow(1.0 - nv, 4.5);
    float foam = 1.0 - A.a;
    vec3 body = alb * (upC.rgb * 1.15 + sunC.rgb * sh * (.30 + .55 * max(0.0, dot(N, L))));
    body += alb * sunC.rgb * .55 * pow(max(0.0, dot(normalize(vec3(-L.xy, .15)), V)), 3.0) * sat1(1.0 - N.z) * 3.0;
    col = mix(body, sky(normalize(R), 1.5), fr * (1.0 - foam * .8));
    vec3 H = normalize(L + V);
    col += sunC.rgb * pow(max(0.0, dot(N, H)), 380.0) * 5.0 * sh * (1.0 - foam) * mix(.06, 1.0, smoothstep(.55, .90, N.z));      // non sui fronti ripidi
    for (int i = 0; i < int(glowC.w); i++) {
      vec3 v = lp[i].xyz - P; float l = max(length(v), .02); v /= l;
      col += lc[i].rgb * (pow(max(0.0, dot(N, normalize(v + V))), 90.0) * 2.2 + alb * max(0.0, v.z) * .8) / (.3 + l * l) * smoothstep(lp[i].w, lp[i].w * .25, l);
    }
    col += clip.w * vec3(.4, .5, .7) * fr;
  } else {
    vec3 L = sunD.xyz;
    float att = 1.0;
    if (shadeC.w > .5) { vec3 v = spotP.xyz - P; float d = length(v); L = v / d; att = 1.0 / (1.0 + d * d / (misc.z * misc.z)); }
    float nl = dot(N, L);
    vec3 off = P + N * (.006 + .0016 * dist);
    vec4 q0 = SH0 * vec4(off, 1.0), q1 = SH1 * vec4(off, 1.0);
    q0.xyz = q0.xyz / q0.w * .5 + .5; q1.xyz = q1.xyz / q1.w * .5 + .5;
    float sh = nl > -.35 ? min(q0.w > 0.0 ? pcf(T_sh0, q0.xyz, 1.3 / 2048.0) : 1.0, q1.w > 0.0 ? pcf(T_sh1, q1.xyz, 1.0 / 3072.0) : 1.0) : 1.0;
    sh = mix(1.0, sh, sunD.w);
    bool skin = cls > .5 && cls < 1.5, eyeb = cls > 1.5 && cls < 2.5, hairc = cls > 2.5 && cls < 3.5, clothc = cls > 4.5 && cls < 5.5, leaf = cls > 5.5 && cls < 6.5, metal = cls > 6.5 && cls < 7.5;
    float wrap = skin ? .34 : hairc ? .30 : leaf ? .40 : .10;
    float d = sat1((nl + wrap) / (1.0 + wrap));
    float lit = toon(d, eyeb ? .2 : sunC.w) * sh * att;
    vec3 key = sunC.rgb * lit;
    if (skin) key += sunC.rgb * vec3(.20, .040, .014) * exp(-nl * nl / .055) * (.35 + .65 * sh) * att * dnC.w;
    if (leaf) key += sunC.rgb * vec3(.55, .62, .22) * max(0.0, -nl) * sh * att;
    float a2 = A.a * ao;
    a2 = (skin ? .34 : hairc ? .30 : clothc ? .16 : .06) + (skin ? .66 : hairc ? .70 : clothc ? .84 : .94) * a2;      // le ombre restano leggibili
    vec3 aoc = skin ? pow(vec3(a2), vec3(.72, 1.0, 1.08)) : vec3(a2);
    vec3 amb = mix(dnC.rgb, upC.rgb, N.z * .5 + .5) * aoc;
    amb += clip.w * vec3(.50, .62, .85) * (.4 + .6 * max(0.0, N.z)) * a2;
    if (skin) amb *= vec3(1.07, .98, .94);
    float nv = max(0.0, dot(N, V));
    // controluce
    float rm = pow(1.0 - nv, rimC.w) * sat1(dot(N, rimD.xyz) * .8 + .45);
    vec3 Ns = mat3(VW) * N;
    float d00 = zlin(z);
    ivec2 of = ivec2(normalize(Ns.xy + 1e-5) * size.y * clamp(.030 / d00, .004, .016));
    float edge = smoothstep(.05, .30, zlin(texelFetch(T_z, clamp(ip + of, ivec2(0), ivec2(size.xy) - 1), 0).r) - d00);
    vec3 rim = rimC.rgb * rm * a2 * mix(.12, 1.0, edge) * (hairc ? 1.25 : 1.0);
    vec3 pts = vec3(0.0);
    vec3 H = normalize(L + V);
    float pw = exp2(10.0 * (1.0 - rough) + 1.0), f0 = skin ? .028 : metal ? .0 : .040;
    float sp = pow(max(0.0, dot(N, H)), pw) * (pw + 6.0) * .06 * f0 * 4.0;
    vec3 spec = sunC.rgb * sp * sh * att * max(0.0, nl * 1.2 + .2);
    for (int i = 0; i < int(glowC.w); i++) {
      vec3 v = lp[i].xyz - P; float l = max(length(v), .02); v /= l;
      float k = 1.0 / (.12 + max(l * l, .20)) * smoothstep(lp[i].w, lp[i].w * .25, l);
      float n2 = sat1((dot(N, v) + wrap + .06) / (1.06 + wrap));
      pts += lc[i].rgb * toon(n2, sunC.w) * k * mix(1.0, a2, .7);
      vec3 h2 = normalize(v + V);
      spec += lc[i].rgb * pow(max(0.0, dot(N, h2)), pw) * (pw + 6.0) * .06 * f0 * 3.0 * k * step(0.0, dot(N, v));
    }
    col = alb * (key + amb + pts) + rim * (.35 * vec3(1.0) + alb) + (hairc ? spec * .30 * sqrt(alb) : spec * a2);
    if (clothc) col += alb * (key + amb) * pow(1.0 - nv, 3.0) * .30;
    if (metal) { vec3 R = reflect(-V, N); col += alb * sky(R, 3.0 + rough * 3.0) * 1.1 * a2 + alb * sunC.rgb * pow(max(0.0, dot(R, L)), 24.0) * sh * 2.6; }
    if (misc.w > 0.0 && !eyeb) { vec3 R = reflect(-V, N); float fr = .03 + .40 * pow(1.0 - nv, 4.0); col += sky(R, 4.0) * fr * misc.w * a2 * .8; }
    if (eyeb) {
      // punto luce negli occhi: sempre vivo, anche controluce
      vec3 R = reflect(-V, N);
      vec3 C1 = normalize(V + .55 * normalize(vec3(L.xy, .5)) + vec3(0, 0, .30));
      float g1 = smoothstep(.962, .974, dot(R, C1));
      vec3 C2 = normalize(V - .40 * normalize(vec3(L.xy, .2)) - vec3(0, 0, .16));
      float g2 = smoothstep(.985, .994, dot(R, C2)) * .30;
      col += (sunC.rgb * .22 + upC.rgb * .8 + .22) * (g1 + g2) * (.35 + .65 * A.a);
    }
  }
  // contorni a inchiostro: dove cambia la profondità o la piega della forma
  if (rimD.w > 0.0 && cls < 7.5) {
    float d0 = zlin(z);
    float r1 = zlin(texelFetch(T_z, ip + ivec2(1, 0), 0).r), l1 = zlin(texelFetch(T_z, ip - ivec2(1, 0), 0).r);
    float u1 = zlin(texelFetch(T_z, ip + ivec2(0, 1), 0).r), b1 = zlin(texelFetch(T_z, ip - ivec2(0, 1), 0).r);
    float lap = max(max(r1 + l1 - 2.0 * d0, u1 + b1 - 2.0 * d0), 0.0);     // solo sul lato vicino: linea sottile
    float e = smoothstep(.010, .045, lap / (d0 * .55 + .4));
    vec3 n1 = texelFetch(T_g1, ip + ivec2(1, 0), 0).xyz, n2 = texelFetch(T_g1, ip + ivec2(0, 1), 0).xyz;
    float dn = max(1.0 - dot(N, normalize(n1 + 1e-5)), 1.0 - dot(N, normalize(n2 + 1e-5)));
    float en = smoothstep(.22, .75, dn) * (cls == 3.0 || cls == 6.0 ? .0 : cls == 2.0 ? 0.0 : .62);
    float ln = max(e * (cls == 6.0 ? .35 : cls == 3.0 ? .60 : 1.0), en) * rimD.w * mix(1.0, .25, smoothstep(9.0, 40.0, d0));
    col *= mix(vec3(1.0), alb * .30 + vec3(.10, .065, .05), ln);
  }
  // aria
  if (fogC.w > 0.0) {
    float hz = exp(-max(0.0, P.z) / clip.z);
    float f = 1.0 - exp(-fogC.w * dist * hz);
    col = mix(col, (fogC.rgb + glowC.rgb * glow) * (1.0 + clip.w * 1.6), f);
  }
  if (!(dot(col, vec3(1.0)) < 400.0)) col = min(max(alb, 0.0), 1.0) * .5;      // mai un punto impazzito
  o = vec4(col, 1.0);
}
