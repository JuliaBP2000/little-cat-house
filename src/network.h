#pragma once
#include <ESP8266WebServer.h>
#include <ESP8266HTTPUpdateServer.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClientSecureBearSSL.h>
#include <ArduinoJson.h>
#include "roots.h"

struct Forecast {
  int temp = 0;
  int code = -1;
  bool night = false;
  uint32_t received = 0;
} forecast;

bool fetchForecast() {
  BearSSL::X509List trust(roots);
  BearSSL::WiFiClientSecure tls;
  tls.setTrustAnchors(&trust);
  HTTPClient http;
  http.useHTTP10(true);
  http.setTimeout(8000);
  if (!http.begin(tls, "https://api.open-meteo.com/v1/forecast?latitude=-30.0346&longitude=-51.2177&current=temperature_2m,weather_code,is_day&timezone=America%2FSao_Paulo")) return false;
  if (http.GET() != HTTP_CODE_OK) return false;
  StaticJsonDocument<1024> data;
  if (deserializeJson(data, http.getStream())) return false;
  JsonObject cur = data["current"];
  if (!cur["temperature_2m"].is<float>() || !cur["weather_code"].is<int>() ||
      !cur["is_day"].is<int>()) return false;
  forecast = {int(roundf(cur["temperature_2m"].as<float>())), cur["weather_code"].as<int>(),
              cur["is_day"].as<int>() == 0, millis()};
  return true;
}

void maintainWeather(bool synced) {
  static uint32_t last = 0, interval = 0;
  if (forecast.code >= 0 && millis()-forecast.received >= 1800000) forecast.code = -1;
  if (!synced || !WiFi.isConnected() || millis()-last < interval) return;
  interval = fetchForecast() ? 900000 : 120000;
  last = millis();
}

// Three complete takes. Only simulated readings are shown during playback.
struct Shot { uint8_t mode, hour, minute, temp, code; bool night; };
constexpr Shot shots[] = {
  {5,7,0,18,0,false}, {6,9,0,21,3,false}, {8,11,45,23,61,false},
  {1,12,0,24,3,false}, {4,17,59,25,0,false}, {7,18,0,23,3,true},
  {0,20,0,21,61,true}, {2,21,0,20,3,true}, {3,22,0,18,0,true}
};
constexpr uint32_t shotMs = 24 * 150;
constexpr uint32_t shotCount = sizeof(shots)/sizeof(shots[0]);
bool filming = false;
uint32_t takeStart = 0;

class LanUpdate {
  ESP8266WebServer server{80};
  ESP8266HTTPUpdateServer updater;
  bool opened = false, finished = false;
  uint32_t start = 0, connectedAt = 0;
  char key[13] = {};
public:
  void poll() {
    if (finished) return;
    if (!opened) {
      if (!WiFi.isConnected()) return;
      snprintf(key,sizeof(key),"%08X%04X",ESP.random(),ESP.random() & 0xffff);
      updater.setup(&server,"/update","admin",key);
      server.on("/demo", HTTP_GET, [this](){
        if (!server.authenticate("admin",key)) return server.requestAuthentication();
        server.send_P(200,PSTR("text/html"),PSTR(R"HTML(<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Little Cat House</title><style>body{font:18px system-ui;background:#fff3e8;color:#573344;text-align:center;margin:12vh auto}button{font:inherit;padding:16px;background:#ffd25d;border:0;border-radius:15px;margin:8px}</style><h1>Little Cat House</h1><p>9 cenas · 32,4 s por volta · 3 voltas</p><p>Horários e clima simulados</p><form method=post><button name=action value=start>Iniciar do café</button><button name=action value=stop>Voltar à rotina</button></form>)HTML"));
      });
      server.on("/demo", HTTP_POST, [this](){
        if (!server.authenticate("admin",key)) return server.requestAuthentication();
        filming = server.arg("action")=="start";
        takeStart = millis();
        start = takeStart;
        server.sendHeader("Location","/demo");
        server.send(303);
      });
      server.begin();
      connectedAt = start = millis();
      opened = true;
    }
    if (millis()-start >= 300000 || !WiFi.isConnected()) {
      server.stop();
      finished = true;
      return;
    }
    server.handleClient();
  }

  void banner() {
    if (filming || !opened || finished || millis()-connectedAt >= 45000) return;
    screen.fillRect(0,194,240,46,0x4989);
    screen.setTextColor(0xffda,0x4989);
    screen.setTextSize(2);
    screen.drawCentreString(WiFi.localIP().toString(),120,199,1);
    screen.drawCentreString(String("admin ")+key,120,219,1);
  }
};

LanUpdate lanUpdate;

// Wi-Fi configuration remains exclusive to the temporary access point.
bool configureNetwork() {
  ESP8266WebServer web(80);
  ESP8266HTTPUpdateServer updater;
  char key[13];
  snprintf(key,sizeof(key),"%08X%04X",ESP.random(),ESP.random() & 0xffff);
  WiFi.persistent(false);
  WiFi.mode(WIFI_AP);
  if (!WiFi.softAP("LittleCatHouse",key)) return false;
  screen.fillScreen(0x4989);
  screen.setCursor(8,20);
  screen.setTextColor(0xffda);
  screen.setTextSize(2);
  screen.println("Little Cat House");
  screen.println("\nWi-Fi:");
  screen.println("LittleCatHouse");
  screen.println("\nSenha:");
  screen.println(key);
  screen.println("\n192.168.4.1");
  screen.println("Usuario: admin");
  digitalWrite(backlight, LOW);
  bool connect = false;
  String name, pass;
  web.on("/", HTTP_GET, [&](){
    if (!web.authenticate("admin",key)) return web.requestAuthentication();
    web.send_P(200,PSTR("text/html"),PSTR(R"HTML(<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><h2>Little Cat House</h2><form method=post action=/wifi onsubmit="this.elements.epoch.value=Math.floor(Date.now()/1000)"><input type=hidden name=epoch>Rede 2,4 GHz <input name=ssid required maxlength=32><p>Senha <input type=password name=pass maxlength=63></p><button>Conectar</button></form><p><a href="/update">Atualizar firmware</a></p>)HTML"));
  });
  web.on("/wifi", HTTP_POST, [&](){
    if (!web.authenticate("admin",key)) return web.requestAuthentication();
    name=web.arg("ssid"); pass=web.arg("pass");
    if (!name.length() || name.length()>32 || pass.length()>63 || (pass.length() && pass.length()<8))
      return web.send(400,"text/plain","Confira a rede e a senha.");
    web.send(200,"text/plain","Conectando. Confira o display.");
    // Use the local browser clock while awaiting the first NTP response.
    long epoch=web.arg("epoch").toInt();
    if (epoch>1700000000 && time(nullptr)<1700000000) {
      timeval tv{epoch,0};
      settimeofday(&tv,nullptr);
    }
    connect=true;
  });
  updater.setup(&web,"/update","admin",key);
  web.begin();
  uint32_t opened=millis();
  while (!connect && millis()-opened<300000) {
    web.handleClient();
    delay(2);
  }
  delay(200);
  web.stop();
  WiFi.softAPdisconnect(true);
  WiFi.mode(WIFI_STA);
  if (connect) {
    WiFi.persistent(true);
    WiFi.begin(name.c_str(),pass.c_str());
    WiFi.persistent(false);
  } else WiFi.begin();
  return connect;
}
