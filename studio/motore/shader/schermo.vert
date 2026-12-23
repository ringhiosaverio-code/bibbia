in vec2 in_q;
out vec2 uv;
void main() { uv = in_q * .5 + .5; gl_Position = vec4(in_q, 0.0, 1.0); }
