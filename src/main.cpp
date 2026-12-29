#include <Arduino.h>
#include <TFT_eSPI.h>
#include "art.h"
#include <ESP8266WiFi.h>
#include <time.h>
#include <sys/time.h>


TFT_eSPI screen;
constexpr int backlight = 5;
uint16_t line[240];

#include "network.h"

void maintainConnection(bool synced) {
  static bool started = false;
  static uint32_t attempt = 0;
  if (!WiFi.isConnected()) {
    started = false;
    if (millis()-attempt >= 30000) {
      attempt = millis();
      WiFi.reconnect();
    }
    return;
  }
  if (!started || (!synced && millis()-attempt >= 60000)) {
    configTime("<-03>3", "pool.ntp.org", "time.google.com", "time.cloudflare.com");
    started = true;
    attempt = millis();
  }
}

void setup() {
  pinMode(backlight, OUTPUT);
  digitalWrite(backlight, HIGH);
  screen.init();
  screen.setRotation(0);
  screen.setSwapBytes(true);
  screen.fillScreen(TFT_BLACK);
  screen.setTextSize(2);
  screen.setTextColor(TFT_WHITE);
  screen.drawString("Conectando...",25,105);
  digitalWrite(backlight, LOW);
  WiFi.persistent(false);
  WiFi.mode(WIFI_STA);
  WiFi.begin();
  WiFi.setAutoReconnect(true);
  const auto start = millis();
  while (!WiFi.isConnected() && millis()-start < 15000) delay(100);
  while (!WiFi.isConnected() && configureNetwork()) {
    screen.fillScreen(0x4989);
    screen.drawString("Conectando...",25,105);
    const uint32_t sent = millis();
    while (!WiFi.isConnected() && millis()-sent<25000) delay(100);
    if (!WiFi.isConnected()) {
      screen.drawString("Falha no Wi-Fi",24,142);
      delay(3000);
    }
  }
  WiFi.setAutoReconnect(true);
  setenv("TZ","<-03>3",1);
  tzset();
  screen.fillScreen(0x4989);
}

void loop() {
  lanUpdate.poll();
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
  const bool synced = epoch > 1700000000;
  maintainConnection(synced);
  maintainWeather(synced);
  char clockText[8] = "--:--";
  bool night = activity == 3;
  if (synced) {
    struct tm local;
    localtime_r(&epoch, &local);
    activity = scheduleByQuarter[local.tm_hour * 4 + local.tm_min / 15];
    night = local.tm_hour < 6 || local.tm_hour >= 18;
    strftime(clockText,sizeof(clockText),"%H:%M",&local);
  }
  const int code = forecast.code;
  if (code >= 0) night = forecast.night;
  const int sky = (night ? 3 : 0) + (code >= 51 ? 2 : code >= 2 ? 1 : 0);
  static int prevCode=-2, prevTemp=0, prevSky=-1;
  static time_t minute=-1;
  static int prevStatus=-1;
  const int status = !WiFi.isConnected() ? 0 : !synced ? 1 : 2;
  if (prevStatus!=status || epoch/60 != minute || prevCode!=code || prevTemp!=forecast.temp || prevSky!=sky) {
    prevStatus=status;
    minute=epoch/60; prevCode=code; prevTemp=forecast.temp; prevSky=sky;
    screen.fillRect(0,0,240,33,0x4989);
    screen.setTextColor(0xffda,0x4989);
    screen.setTextSize(3);
    screen.drawString(clockText,5,5);
    screen.setTextSize(2);
    screen.setTextColor(0xff0a,0x4989);
    screen.drawCentreString("POA",130,0,1);
    screen.setTextColor(0xffda,0x4989);
    screen.drawCentreString(status==0?"WiFi?":status==1?"NTP":code<0?"...":code>=51?"Chuva":code>=2?"Nuvem":night?"Lua":"Sol",130,17,1);
    char temp[10]="-- C";
    if (code>=0) snprintf(temp,sizeof(temp),"%d C",forecast.temp);
    screen.drawRightString(temp,235,9,1);
    screen.drawCircle(216,10,2,0xffda);
  }
  const auto frame = pgm_read_word(sequence + (sky * modeCount + activity)*24 + step);
  for (int y=4; y<73; ++y) {
    auto run = runs + 4 * pgm_read_word(&frames[frame][y]);
    for (int x=0; x<240;) {
      const int count=pgm_read_byte(run++)*3;
      const uint16_t color=colors[pgm_read_byte(run++)];
      for (int i=0;i<count;i++) line[x++]=color;
    }
    for (int i=0;i<3;i++)
      screen.pushImage(0,21+y*3+i,240,1,line);
    yield();
  }
  digitalWrite(backlight, LOW);
  lanUpdate.banner();
  step = (step + 1) % 24;
}
