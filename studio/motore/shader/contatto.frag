in vec2 uv; out vec4 o;
uniform sampler2D T_g1; uniform sampler2D T_z;
vec3 pos(vec2 u, float z) { vec4 p = iVP * vec4(vec3(u, z) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
void main() {
  float z = texture(T_z, uv).r;
  if (z >= 1.0) { o = vec4(1.0, 1e4, 0, 0); return; }
  vec3 P = pos(uv, z), N = texture(T_g1, uv).xyz;
  float d = length(P - eye.xyz);
  float rad = clamp(.42, .02 * d, .09 * d);            // metri
  float px = rad / d * (length(vec3(VP[0][0], VP[1][0], VP[2][0])) * .5);
  ivec2 ip = ivec2(gl_FragCoord.xy) & 3;
  float ph = float((ip.x * 5 + ip.y * 3 + ((ip.x ^ ip.y) & 1) * 2) & 15) / 16.0;
  float s = 0.0;
  for (int i = 0; i < 9; i++) {
    float a = (float(i) + ph) * 2.39996, r = sqrt((float(i) + .5 + ph * .5) / 9.5);
    vec2 u = uv + vec2(cos(a), sin(a) * size.x * size.w) * r * px;
    float zz = texture(T_z, u).r;
    vec3 v = pos(u, zz) - P;
    float l2 = dot(v, v);
    float k = max(0.0, dot(v, N) - .012 * d * .25 - .004);
    s += k / (l2 + .012) * smoothstep(rad * rad * 3.2, 0.0, l2) * .16;
  }
  o = vec4(max(0.0, 1.0 - s * 1.25), d, 0, 0);
}
