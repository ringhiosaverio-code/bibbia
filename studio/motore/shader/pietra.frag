#include materia
uniform float rough, scale, liscia;    // liscia: 0 = pietra viva, 1 = levigata
uniform vec4 blocks;     // altezza dei corsi, larghezza dei blocchi, fuga, irregolarità
uniform vec3 mortar;
// superfici verticali: corsi di blocchi; orizzontali: lastre. La direzione si sceglie dalla normale a riposo
void main() {
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec4 a = nz(vT * .13 * scale), b = nz(vT * .9 * scale), d = nz(vT * 3.1 * scale);
  vec3 c = vC.rgb * vC.rgb;
  float h = ((b.g - .5) * .030 + (b.b - .5) * .016 + (d.b - .5) * .006) * (1.0 - liscia);
  float t = 1.0;
  if (blocks.x > 0.0) {
    vec3 n = abs(N);
    vec2 q = n.z > .75 ? vT.xy : (n.x > n.y ? vT.yz : vT.xz);
    q += (vec2(a.g, a.b) - .5) * blocks.w;
    float row = floor(q.y / blocks.x);
    float sh = fract(sin(row * 12.9898) * 43758.5453);
    float u = q.x / blocks.y * (.8 + .4 * sh) + sh * 5.0;
    vec2 f = vec2(fract(u), fract(q.y / blocks.x));
    vec2 e = min(f, 1.0 - f) * vec2(blocks.y, blocks.x);
    float m = min(e.x, e.y);
    t = smoothstep(blocks.z * .35, blocks.z * 1.6, m);
    float id = fract(sin((floor(u) * 7.3 + row * 157.1)) * 43758.5453);
    c *= .80 + .38 * id;
    c = mix(c, c * vec3(1.08, .98, .86), fract(id * 9.1) * .6);
    h += smoothstep(0.0, blocks.z * 3.0, m) * .018 + id * .004;
  }
  c *= 1.0 + (.42 * (a.g - .5) + .40 * (b.g - .5) + .30 * (d.b - .5)) * (1.0 - liscia * .55);
  c = mix(mortar * (.8 + .4 * b.g), c, t);
  N = bump(N, h / scale);
  put(c, vC.a * mix(.72, 1.0, t), N, 0.0, rough - .35 * misc.w);
}
