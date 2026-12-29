#include <Arduino.h>
#include <TFT_eSPI.h>
#include "art.h"
#include <ESP8266WiFi.h>
#include <time.h>
#if __has_include("wifi.local.h")
#include "wifi.local.h"
#else
constexpr char ssid[] = "";
constexpr char password[] = "";
#endif

TFT_eSPI screen;
constexpr int backlight = 5;
uint16_t line[240];

void setup() {
  pinMode(backlight, OUTPUT);
  digitalWrite(backlight, HIGH);
  WiFi.persistent(false);
  if (ssid[0]) {
    WiFi.mode(WIFI_STA);
    WiFi.setAutoReconnect(true);
    WiFi.begin(ssid, password);
    configTime("<-03>3", "pool.ntp.org", "time.google.com");
  } else {
    WiFi.mode(WIFI_OFF);
  }
  screen.init();
  screen.setRotation(0);
  screen.setSwapBytes(true);
}

void loop() {
  static uint32_t last = 0;
  static uint8_t step = 0;
  const uint32_t now = millis();
  if (now - last < 150) {
    delay(1);
    return;
  }
  last = now;
  const time_t epoch = time(nullptr);
  static uint8_t demo = 0;
  static uint32_t changed = 0;
  if (now - changed >= 18000) {
    changed = now;
    demo = (demo + 1) % (sizeof(sequence) / 24);
  }
  uint8_t activity = demo;
  if (epoch > 1700000000) {
    struct tm local;
    localtime_r(&epoch, &local);
    activity = scheduleByQuarter[local.tm_hour * 4 + local.tm_min / 15];
  }
  const auto frame = frames[sequence[24 * activity + step]];
  for (int y = 0; y < 80; ++y) {
    for (int x = 0; x < 80; ++x) {
      const auto color = colors[pgm_read_byte(frame + y * 80 + x)];
      for (int i = 0; i < 3; ++i) line[x * 3 + i] = color;
    }
    for (int i = 0; i < 3; ++i)
      screen.pushImage(0, y * 3 + i, 240, 1, line);
    yield();
  }
  digitalWrite(backlight, LOW);
  step = (step + 1) % 24;
}
