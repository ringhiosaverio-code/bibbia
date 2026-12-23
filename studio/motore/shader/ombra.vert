in vec3 in_pos;
#ifdef COPIE
in vec4 in_m0; in vec4 in_m1; in vec4 in_m2;
#endif
uniform mat4 M;
void main() {
  vec3 p = in_pos;
#ifdef COPIE
  vec4 q = vec4(in_pos, 1.0);
  p = vec3(dot(in_m0, q), dot(in_m1, q), dot(in_m2, q));
#endif
  gl_Position = M * vec4(p, 1.0);
}
