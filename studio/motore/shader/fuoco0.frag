in vec2 uv; out vec4 o;
uniform sampler2D T_src; uniform sampler2D T_z;
uniform float A, D;       // sfocatura dello sfondo in pixel (a mezza grandezza), distanza a fuoco
float zlin(float z) { return 2.0 * clip.x * clip.y / (clip.y + clip.x - (z * 2.0 - 1.0) * (clip.y - clip.x)); }
void main() {
  float z = zlin(texture(T_z, uv).r);
  float c = z > D ? min(A * (z - D) / z, 13.0) : -min(A * (D - z) / z * .5, 5.0);
  o = vec4(min(texture(T_src, uv).rgb, vec3(9.0)), c);
}
