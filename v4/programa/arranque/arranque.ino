/* Rover CUCHUCO 1, version 4. Borrador para que Alejandro lo una con la telemetria y el video.
   Placa: "AI Thinker ESP32-CAM". Librerias: Adafruit BMP280 y TinyGPSPlus.
   Pines (sin tarjeta microSD): 13 y 12 motor del lado de la bateria, 2 y 4 motor del lado de los sensores, 15 SDA, 14 SCL, 3 llega el GPS.
   El rover anda con la cola atras. Andando, el lado de los sensores queda a su derecha y el de la bateria a su izquierda.
   Si una llanta gira hacia atras, se cambian entre si los dos cables de ese motor.
   Para cargar el programa hay que soltar el cable del pin 3 (GPS), porque es el mismo que usa el cargador.

   Uso: prender, conectarse al WiFi "CUCHUCO1", abrir 192.168.4.1, escribir la meta y tocar "Armar" con el rover quieto en el piso.
   OJO: si se arma y se deja caer, los motores arrancan solos. Tocar "Guardar" para desarmarlo. */
#include <Adafruit_BMP280.h>
#include <Preferences.h>
#include <TinyGPSPlus.h>
#include <WebServer.h>
#include <WiFi.h>
#include <Wire.h>
#include "logica.h"

const int BAT_A = 13, BAT_B = 12, SEN_A = 2, SEN_B = 4, SDA_ = 15, SCL_ = 14;
const char *CLAVE = "cambiar-esta-clave";  // minimo 8 letras
const uint8_t MPU = 0x68;

Rover rover;
Lectura L;
Preferences memoria;
Adafruit_BMP280 bmp;
TinyGPSPlus gps;
WebServer web(80);
bool hayBmp = false;
float piso = 1013.25;
double metaLat = 0, metaLon = 0;
uint32_t tGuarda = 0, tBmp = 0, tEnvia = 0;
Estado antes = GUARDADO;

void motor(int a, int b, float v) {
  int p = constrain((int)(fabsf(v) * 255), 0, 255);
  analogWrite(a, v > 0 ? p : 0);
  analogWrite(b, v < 0 ? p : 0);
}

void escribe(uint8_t reg, uint8_t val) { Wire.beginTransmission(MPU); Wire.write(reg); Wire.write(val); Wire.endTransmission(); }

// Acelerometro y giroscopio. Deja en L.giro cuanto gira el rover visto desde arriba, este como este el cuerpo.
void leeAcelerometro(float dt) {
  static float arriba[3] = {0, 0, 1}, sesgo[3] = {0, 0, 0};
  Wire.beginTransmission(MPU); Wire.write(0x3B);
  L.acel = Wire.endTransmission(false) == 0 && Wire.requestFrom(MPU, (uint8_t)14) == 14;
  if (!L.acel) { L.giro = NAN; return; }
  int16_t v[7];
  for (int i = 0; i < 7; i++) { v[i] = Wire.read() << 8; v[i] |= Wire.read(); }  // 0 a 2 acelerometro, 3 temperatura, 4 a 6 giroscopio
  float a[3], g[3];
  for (int i = 0; i < 3; i++) { a[i] = v[i] / 2048.f; g[i] = v[i + 4] / 65.5f; }  // escalas de 16 g y 500 grados por segundo
  L.a = sqrtf(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
  // OJO: el primer eje debe ser el de las ruedas. Si la placa queda girada, cambiar a[0] por a[1] o a[2].
  L.punta = L.a > 0.3f ? fabsf(a[0]) / L.a : 0;
  float k = dt / (0.5f + dt), m = 0;
  if (L.a > 0.5f && L.a < 2) for (int i = 0; i < 3; i++) arriba[i] += k * (a[i] / L.a - arriba[i]);  // hacia donde queda arriba, sin las vibraciones
  for (int i = 0; i < 3; i++) m += arriba[i] * arriba[i];
  // quieto en el piso: lo que marque el giroscopio es su error, y se resta despues
  bool quieto = (rover.e == GUARDADO || rover.e == GOLPEADO) && fabsf(L.a - 1) < 0.08f && fabsf(g[0]) + fabsf(g[1]) + fabsf(g[2]) < 15;
  L.giro = 0;
  for (int i = 0; i < 3; i++) { if (quieto) sesgo[i] += k * (g[i] - sesgo[i]); L.giro += (g[i] - sesgo[i]) * arriba[i] / sqrtf(m); }
}

void pagina() {
  static const char *N[] = {"guardado", "ARMADO", "cayendo", "golpeado", "rodando", "termino"};
  String s = "<meta name=viewport content='width=device-width'><h2>Rover: " + String(N[rover.e]) + "</h2><p>Aceleracion " + String(L.a, 2) + " g, altura " + String(L.alt, 1) + " m, satelites " + String(gps.satellites.value()) + ", meta a " + String(L.dist, 1) + " m</p>";
  s += "<form action=/armar>Latitud <input name=lat value='" + String(metaLat, 6) + "'><br>Longitud <input name=lon value='" + String(metaLon, 6) + "'><br><button>Armar</button></form><form action=/guardar><button>Guardar</button></form>";
  web.send(200, "text/html", s);
}

void setup() {
  for (int p : {BAT_A, BAT_B, SEN_A, SEN_B}) { pinMode(p, OUTPUT); digitalWrite(p, LOW); }  // motores quietos desde el primer instante
  Serial.begin(9600);
  Wire.begin(SDA_, SCL_, 400000);
  Wire.setTimeOut(20);
  escribe(0x6B, 0);     // despierta el MPU6050
  escribe(0x1B, 0x08);  // giroscopio de 500 grados por segundo
  escribe(0x1C, 0x18);  // 16 g
  escribe(0x1A, 2);     // filtro de 94 Hz
  hayBmp = bmp.begin(0x76);
  memoria.begin("rover");
  piso = memoria.getFloat("piso", 1013.25);
  metaLat = memoria.getDouble("lat", 0);
  metaLon = memoria.getDouble("lon", 0);
  // si se apago un instante, sigue desde donde iba
  Estado e = (Estado)memoria.getUChar("estado", GUARDADO);
  uint32_t t = millis();
  if (e == ARMADO || e == CAYO_LIBRE) rover.armar(t);
  if (e == GOLPEADO || e == RODANDO) { delay(1000); rover.seguir(millis(), memoria.getUInt("rodo", 0)); }
  antes = rover.e;
  WiFi.softAP("CUCHUCO1", CLAVE);
  web.on("/", pagina);
  web.on("/armar", [] {
    metaLat = web.arg("lat").toDouble(); metaLon = web.arg("lon").toDouble();
    if (hayBmp) piso = bmp.readPressure() / 100;
    memoria.putDouble("lat", metaLat); memoria.putDouble("lon", metaLon); memoria.putFloat("piso", piso); memoria.putUInt("rodo", 0);
    rover.armar(millis()); pagina();
  });
  web.on("/guardar", [] { rover.e = GUARDADO; pagina(); });
  web.begin();
}

void loop() {
  static uint32_t tMpu = 0;
  uint32_t t = millis();
  leeAcelerometro((t - tMpu) / 1000.f);
  tMpu = t;
  if (hayBmp && t - tBmp > 100) {
    tBmp = t;
    float p = bmp.readPressure() / 100;
    L.alt = p > 300 && p < 1100 ? 44330 * (1 - powf(p / piso, 0.1903f)) : NAN;
  }
  while (Serial.available()) gps.encode(Serial.read());
  bool fijo = gps.location.isValid() && gps.location.age() < 2500;
  L.nuevo = fijo && gps.location.isUpdated();
  L.vel = fijo && gps.speed.isValid() ? gps.speed.mps() : NAN;
  L.rumbo = fijo && L.vel > 0.1f ? gps.course.deg() : NAN;
  bool hayMeta = metaLat != 0 || metaLon != 0;
  L.dist = fijo && hayMeta ? TinyGPSPlus::distanceBetween(gps.location.lat(), gps.location.lng(), metaLat, metaLon) : NAN;
  L.meta = fijo && hayMeta ? TinyGPSPlus::courseTo(gps.location.lat(), gps.location.lng(), metaLat, metaLon) : NAN;

  if (fijo && hayMeta) {  // metros contados desde la meta
    L.norte = (gps.location.lat() - metaLat) * 110574;
    L.este = (gps.location.lng() - metaLon) * 111320 * cos(metaLat * DEG_TO_RAD);
  } else L.nuevo = false;

  Orden o = rover.paso(t, L);
  motor(SEN_A, SEN_B, o.der);
  motor(BAT_A, BAT_B, o.izq);

  if (rover.e != antes) { antes = rover.e; memoria.putUChar("estado", rover.e); }
  if (rover.e == RODANDO && t - tGuarda > 5000) { tGuarda = t; memoria.putUInt("rodo", t - rover.inicio); }
  web.handleClient();
  // Aqui va el envio de telemetria de Alejandro: L.a, L.alt, bmp.readTemperature(), gps.location
  delay(5);
}
