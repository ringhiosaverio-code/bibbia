#include materia
uniform float power;
void main() { put(vC.rgb * vC.rgb, sat1(power / 16.0), normalize(vN), 4.0, .5); }
