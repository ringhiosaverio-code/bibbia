in vec3 in_pos; in vec3 in_nrm; in vec4 in_col; in vec3 in_tex; in vec4 in_par;
#ifdef COPIE
in vec4 in_m0; in vec4 in_m1; in vec4 in_m2; in vec4 in_tint;
#endif
out vec3 vP; out vec3 vN; out vec4 vC; out vec3 vT; out vec4 vQ;
void main() {
#ifdef COPIE
  vec4 p = vec4(in_pos, 1.0);
  vP = vec3(dot(in_m0, p), dot(in_m1, p), dot(in_m2, p));
  vN = normalize(vec3(dot(in_m0.xyz, in_nrm), dot(in_m1.xyz, in_nrm), dot(in_m2.xyz, in_nrm)));
  float bend = in_tint.w;
  if (bend > 0.0) {            // foglie ed erba mosse dal vento
    float h = in_pos.z;
    float w = sin(eye.w * 1.7 + vP.x * .7 + vP.y * .9) + .5 * sin(eye.w * 3.1 + vP.x * 1.9);
    vP.xy += vec2(.8, .45) * w * h * bend * .035;
  }
  vC = vec4(in_col.rgb * sqrt(in_tint.rgb), in_col.a);
  vT = vP * 1.0;
#else
  vP = in_pos; vN = in_nrm; vC = in_col; vT = in_tex;
#endif
  vQ = in_par;
  gl_Position = VP * vec4(vP, 1.0);
}
