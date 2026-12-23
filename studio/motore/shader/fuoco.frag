in vec2 uv; out vec4 o;
uniform sampler2D T_src;
void main() {
  vec4 c0 = textureLod(T_src, uv, 0.0);
  float r0 = abs(c0.a);
  if (r0 < .5) { o = vec4(c0.rgb, 0.0); return; }
  vec3 s = c0.rgb; float w = 1.0;
  vec2 px = 2.0 * size.zw;
  for (int i = 1; i < 18; i++) {
    float a = float(i) * 2.39996, r = sqrt(float(i) / 17.0) * r0;
    vec4 q = textureLod(T_src, uv + vec2(cos(a), sin(a)) * r * px, 0.0);
    float k = smoothstep(r - 1.5, r + .5, abs(q.a) + .5);
    s += q.rgb * k; w += k;
  }
  o = vec4(s / w, r0 / 13.0);
}
