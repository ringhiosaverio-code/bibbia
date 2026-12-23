in vec2 uv; out vec4 o;
uniform sampler2D T_src;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec2 c = texelFetch(T_src, p, 0).xy;
  float s = 0.0, w = 0.0;
  for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) {
    vec2 q = texelFetch(T_src, clamp(p + ivec2(x, y), ivec2(0), textureSize(T_src, 0) - 1), 0).xy;
    float k = max(0.0, 1.0 - abs(q.y - c.y) / (.03 * c.y + .04));
    s += q.x * k; w += k;
  }
  o = vec4(w > 0.0 ? s / w : c.x, c.y, 0, 0);
}
