// Logica del rover, sin nada de hardware: asi se puede probar en un computador (ver prueba.cpp).
#pragma once
#include <math.h>
#include <stdint.h>

enum Estado : uint8_t { GUARDADO, ARMADO, CAYO_LIBRE, GOLPEADO, RODANDO, TERMINO };

struct Lectura {
  float a = 1;            // aceleracion total, en veces la gravedad
  float punta = 0;        // 0 = acostado, 1 = parado en una punta (|ax| / a)
  float alt = NAN;        // altura del barometro sobre el piso, en m (NAN si no hay)
  bool acel = true;       // el acelerometro responde
  float vel = NAN;        // velocidad del GPS en m/s (NAN si no hay)
  float rumbo = NAN;      // hacia donde va, en grados
  float meta = NAN;       // hacia donde queda la meta, en grados
  float dist = NAN;       // cuanto falta, en m
};

struct Orden { float der = 0, izq = 0; };  // de -1 (atras) a 1 (adelante); derecha e izquierda del rover cuando anda, con la cola atras

class Rover {
 public:
  Estado e = GUARDADO;
  uint32_t inicio = 0;  // cuando empezo a rodar, en ms

  void armar(uint32_t t) { pasa(ARMADO, t); subio = false; tLibre = tQuieto = tBaro = 0; }
  void seguir(uint32_t t, uint32_t yaRodo) { pasa(RODANDO, t); inicio = t - yaRodo; tMarcha = t; sacude = false; veces = 0; }  // despues de un reinicio

  Orden paso(uint32_t t, const Lectura &l) {
    switch (e) {
      case ARMADO:
        // caida libre: casi no siente peso durante 0,25 s
        if (l.acel && l.a < 0.5f) { if (!tLibre) tLibre = t; if (t - tLibre > 250) pasa(CAYO_LIBRE, t); }
        else tLibre = 0;
        barometro(t, l);
        break;
      case CAYO_LIBRE:
        if (l.acel && l.a > 6) pasa(GOLPEADO, t);
        else if (t - desde > 6000) { pasa(ARMADO, t); tLibre = 0; }  // no hubo golpe: falsa alarma
        barometro(t, l);
        break;
      case GOLPEADO:
        // quieto 2 s seguidos, o 10 s aunque algo lo mueva
        if (l.acel && fabsf(l.a - 1) < 0.15f) { if (!tQuieto) tQuieto = t; } else tQuieto = 0;
        if ((tQuieto && t - tQuieto > 2000) || t - desde > 10000) seguir(t, 0);
        break;
      case RODANDO: return rodar(t, l);
      default: break;
    }
    return {};
  }

 private:
  uint32_t desde = 0, tLibre = 0, tQuieto = 0, tBaro = 0, tMarcha = 0, tLento = 0;
  bool subio = false, sacude = false;
  int veces = 0;

  void pasa(Estado n, uint32_t t) { e = n; desde = t; }

  // segundo camino, por si falla el acelerometro: subio 10 m, volvio a bajar y lleva 4 s en el piso
  void barometro(uint32_t t, const Lectura &l) {
    if (isnan(l.alt)) return;
    if (l.alt > 10) subio = true;
    if (subio && fabsf(l.alt) < 5) { if (!tBaro) tBaro = t; if (t - tBaro > 4000) seguir(t, 0); }
    else tBaro = 0;
  }

  Orden rodar(uint32_t t, const Lectura &l) {
    if (t - inicio > 180000 || (!isnan(l.dist) && l.dist < 2)) { pasa(TERMINO, t); return {}; }
    uint32_t dt = t - tMarcha;
    if (sacude) {
      if (dt > 2400) { sacude = false; tMarcha = t; tLento = 0; return {}; }
      float g = (dt / 300) % 2 ? -1 : 1;
      return veces % 2 ? Orden{g, g} : Orden{g, -g};
    }
    // atascado: parado en la punta 1 s, o despues de 8 s casi sin avanzar durante 4 s
    bool lento = !isnan(l.vel) && l.vel < 0.06f;
    if (!lento) tLento = 0; else if (!tLento) tLento = t;
    bool parado = l.acel && l.punta > 0.77f;
    if ((parado && dt > 1000) || (dt > 8000 && tLento && t - tLento > 4000)) { sacude = true; veces++; tMarcha = t; return {}; }
    float p = dt < 400 ? dt / 400.f : 1;  // arranca suave
    float giro = 0;
    if (dt > 8000 && !isnan(l.rumbo) && !isnan(l.meta)) {
      float d = fmodf(l.meta - l.rumbo + 540, 360) - 180;
      if (fabsf(d) > 12) giro = d > 0 ? fminf(d / 60, 0.8f) : fmaxf(d / 60, -0.8f);
    }
    // para girar a la derecha frena la llanta derecha
    return {p * (giro > 0 ? 1 - giro : 1), p * (giro < 0 ? 1 + giro : 1)};
  }
};
