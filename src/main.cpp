#include <Arduino.h>
#include <TFT_eSPI.h>
#include "art.h"

TFT_eSPI screen;
constexpr int backlight = 5;
uint16_t line[240];

void setup() {
  pinMode(backlight, OUTPUT);
  digitalWrite(backlight, HIGH);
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
  const auto frame = frames[sequence[step]];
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
  step = (step + 1) % sizeof(sequence);
}
