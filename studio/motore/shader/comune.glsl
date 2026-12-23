layout(std140) uniform Scena {
  mat4 VP, iVP, SH0, SH1, VW;
  vec4 eye;     // posizione della macchina, tempo
  vec4 sunD;    // verso la luce, forza dell'ombra
  vec4 sunC;    // colore della luce, morbidezza a due toni
  vec4 upC;     // luce dal cielo, forza dell'ombra di contatto
  vec4 dnC;     // luce rimbalzata dal suolo, calore della pelle
  vec4 fogC;    // aria, densità
  vec4 rimC;    // controluce, esponente
  vec4 rimD;    // direzione del controluce, forza dei contorni
  vec4 size;    // larghezza, altezza e inversi
  vec4 clip;    // vicino, lontano, altezza della foschia, lampo
  vec4 shadeC;  // colore delle ombre, 1 = luce da un punto
  vec4 glowC;   // colore verso il sole, quante lampade
  vec4 spotP;   // posizione della lampada principale, forza del cielo
  vec4 misc;    // rotazione del cielo, interno, -, bagnato
  vec4 lp[4];
  vec4 lc[4];
};
#define PI 3.14159265
float sat1(float x){ return clamp(x, 0.0, 1.0); }
vec3 sat3(vec3 x){ return clamp(x, 0.0, 1.0); }
float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
