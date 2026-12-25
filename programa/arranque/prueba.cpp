// Prueba de la logica en el computador:  g++ -O1 -o prueba prueba.cpp && ./prueba
#include <cstdio>
#include <cstdlib>
#include <initializer_list>
#include "logica.h"
static int malas = 0;
static void revisa(bool ok, const char *n) { printf("%s  %s\n", ok ? "bien" : "MAL ", n); if (!ok) malas++; }
static float ruido() { return (rand() % 2001 - 1000) / 1000.f; }

// Corre un vuelo cada 5 ms. h: altura de la caida. acel y baro: si funcionan. Devuelve cuanto tarda en arrancar desde el golpe (s), o -1
static float vuelo(float h, bool acel, bool baro, uint32_t reinicia = 0) {
  Rover r; Lectura l; r.armar(0);
  const float tCae = sqrtf(2 * h / 9.81f); const uint32_t suelta = 90000, golpe = suelta + tCae * 1000;
  for (uint32_t t = 0; t < golpe + 30000; t += 5) {
    float s = (t - suelta) / 1000.f;
    if (t < 60000) { l.a = 1 + .3f * ruido(); l.alt = 0; }                      // lo cargan y lo cuelgan
    else if (t < suelta) { l.a = 1 + .25f * ruido(); l.alt = h * (t - 60000) / 30000.f; }  // sube
    else if (t < golpe) { l.a = .05f + .012f * s * s * 9.81f + .04f * ruido(); l.alt = h - 4.905f * s * s; }
    else if (t < golpe + 10) { l.a = 16; l.alt = 0; }
    else if (t < golpe + 2500) { l.a = 1 + 1.2f * ruido(); l.alt = 0; }         // rebota y rueda
    else { l.a = 1 + .03f * ruido(); l.alt = 0; }
    l.alt += .5f * ruido(); l.acel = acel; if (!acel) l.a = 1; if (!baro) l.alt = NAN;
    if (reinicia && t >= golpe + reinicia && t < golpe + reinicia + 5) { Estado e = r.e; r = Rover(); if (e == GOLPEADO || e == RODANDO) r.seguir(t, 0); else r.armar(t); }
    Orden o = r.paso(t, l);
    if (o.der || o.izq) { if (t < golpe) return -2; return (t - golpe) / 1000.f; }
  }
  return -1;
}
int main() {
  for (float h : {2.f, 5.f, 15.f, 30.f, 50.f}) { float s = vuelo(h, true, true); char b[80]; snprintf(b, 80, "caida de %.0f m: arranca %.1f s despues del golpe", h, s); revisa(s > 2 && s < 11, b); }
  { float s = vuelo(50, false, true); char b[80]; snprintf(b, 80, "50 m con el acelerometro danado: %.1f s", s); revisa(s > 3 && s < 8, b); }
  { float s = vuelo(50, true, false); char b[80]; snprintf(b, 80, "50 m con el barometro danado: %.1f s", s); revisa(s > 2 && s < 11, b); }
  { float s = vuelo(50, true, true, 1000); char b[80]; snprintf(b, 80, "se reinicia 1 s despues del golpe: %.1f s", s); revisa(s >= 1 && s < 11, b); }
  { int n = 0; for (int i = 0; i < 200; i++) n += vuelo(50, true, true) == -2; revisa(n == 0, "200 vuelos: nunca arranca en el aire"); }
  { Rover r; Lectura l; r.armar(0); bool m = false; for (uint32_t t = 0; t < 1800000; t += 5) { l.a = 1 + .45f * ruido(); if (t % 60000 < 200) l.a = .2f; if (t % 90000 < 10) l.a = 9; l.alt = 1.5f * ruido(); Orden o = r.paso(t, l); m |= o.der || o.izq; } revisa(!m, "media hora cargandolo a mano, con golpes y brincos cortos: no arranca"); }
  { Rover r; Lectura l; l.a = 1; l.punta = 1; r.seguir(0, 0); int c = 0; float u = 0; for (uint32_t t = 0; t < 3300; t += 5) { Orden o = r.paso(t, l); if (o.der * u < 0) c++; if (o.der) u = o.der; } revisa(c >= 6, "parado en la punta: se sacude"); }
  { Rover r; Lectura l; l.vel = .02f; r.seguir(0, 0); bool a = false; for (uint32_t t = 0; t < 7900; t += 5) a |= r.paso(t, l).der < 0; bool b = false; for (uint32_t t = 7900; t < 12000; t += 5) b |= r.paso(t, l).der < 0; revisa(!a && b, "atascado: insiste 8 s y luego se sacude"); }
  { Rover r; Lectura l; l.vel = .22f; l.rumbo = 0; l.meta = 90; r.seguir(0, 0); Orden o; for (uint32_t t = 0; t < 9000; t += 5) o = r.paso(t, l); revisa(o.der < o.izq, "meta a la derecha: frena la llanta derecha"); l.meta = 270; o = r.paso(9005, l); revisa(o.izq < o.der, "meta a la izquierda: frena la izquierda"); l.rumbo = 350; l.meta = 5; o = r.paso(9010, l); revisa(o.der < o.izq, "cruza bien el norte"); }
  { Rover r; Lectura l; l.vel = .2f; r.seguir(0, 0); uint32_t t = 0; for (; r.e == RODANDO && t < 400000; t += 5) r.paso(t, l); revisa(t > 179000 && t < 181000, "se detiene a los 3 minutos"); }
  { Rover r; Lectura l; l.vel = .2f; l.dist = 1.5f; r.seguir(0, 0); r.paso(5, l); revisa(r.e == TERMINO, "se detiene al llegar"); }
  // con giroscopio: x hacia el este, y hacia el norte, angulo desde el este. Un motor da 10 % menos
  auto anda = [](float meta, float seg, float &x, float &y) {
    Rover r; Lectura l; r.seguir(0, 0); float ang = 40; x = y = 0;
    for (uint32_t t = 0; t < seg * 1000; t += 5) {
      Orden o = r.paso(t, l); float d = .24f * o.der, i = .24f * .9f * o.izq; l.giro = (d - i) / .15f * .7f * 57.3f; ang += l.giro * .005f;
      x += (d + i) / 2 * cosf(ang / 57.3f) * .005f; y += (d + i) / 2 * sinf(ang / 57.3f) * .005f;
      l.nuevo = t % 1000 == 0 && !isnan(meta); if (l.nuevo) { l.este = x + .15f * ruido(); l.norte = y + .15f * ruido(); l.meta = meta; }
    }
  };
  float x, y;
  anda(NAN, 60, x, y); revisa(fabsf(atan2f(y, x) * 57.3f - 40) < 6 && hypotf(x, y) > 12, "con giroscopio y un motor mas debil: anda derecho");
  anda(180, 60, x, y); revisa(y < -7 && fabsf(x) < 4, "con giroscopio y sin rumbo del GPS: da la vuelta y va hacia el sur, donde esta la meta");
  printf(malas ? "%d fallas\n" : "todo bien\n", malas); return malas;
}
