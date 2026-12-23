// la distanza più piccola e la più grande intorno a ogni punto
in vec2 uv; out vec2 o;
uniform sampler2D T_z;
float zlin(float z) { return z >= 1.0 ? 9999.0 : 2.0 * clip.x * clip.y / (clip.y + clip.x - (z * 2.0 - 1.0) * (clip.y - clip.x)); }
void main() {
  vec2 e = size.zw;
  vec4 a = textureGather(T_z, uv + vec2(-e.x, -e.y)), b = textureGather(T_z, uv + vec2(e.x, -e.y)), c = textureGather(T_z, uv + vec2(-e.x, e.y)), d = textureGather(T_z, uv + e);
  vec4 m = min(min(a, b), min(c, d)), M = max(max(a, b), max(c, d));
  o = vec2(zlin(min(min(m.x, m.y), min(m.z, m.w))), zlin(max(max(M.x, M.y), max(M.z, M.w))));
}
