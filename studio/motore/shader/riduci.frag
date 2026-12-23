in vec2 uv; out vec4 o;
uniform sampler2D T_src;
uniform float first, thr;
void main() {
  vec2 e = .75 / vec2(textureSize(T_src, 0));
  vec3 a = texture(T_src, uv + vec2(e.x, e.y)).rgb, b = texture(T_src, uv + vec2(-e.x, e.y)).rgb, c = texture(T_src, uv + vec2(e.x, -e.y)).rgb, d = texture(T_src, uv - e).rgb;
  vec3 s = (a + b + c + d) * .25;
  if (first > .5) { s = min(s, vec3(14.0)); float l = max(s.r, max(s.g, s.b)); s *= smoothstep(thr * .7, thr * 1.9, l); }
  o = vec4(s, 1.0);
}
