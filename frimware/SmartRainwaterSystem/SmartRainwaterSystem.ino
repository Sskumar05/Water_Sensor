#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// ======================================
// PIN CONFIGURATION
// ======================================
#define RAIN_SENSOR_PIN  34   // input-only ADC1 pin, fine
#define WATER_SENSOR_PIN 32   // ADC1 pin, fine
#define RELAY_PIN        26

#define OLED_SDA 21
#define OLED_SCL 22

// ======================================
// OLED CONFIGURATION
// ======================================
#define SCREEN_WIDTH  128
#define SCREEN_HEIGHT 64
#define OLED_ADDRESS  0x3C

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, -1);

// ======================================
// SENSOR THRESHOLDS (calibrate from Serial Monitor)
// ======================================
// Rain sensor: lower ADC value = more water on the plate
#define RAIN_WET_THRESHOLD  2500
#define RAIN_DRY_THRESHOLD  3000

// Water-level sensor: higher ADC value = more water detected
#define WATER_HIGH_THRESHOLD  1500
#define WATER_LOW_THRESHOLD   1200
// ======================================
// RELAY CONFIGURATION
// BC547 inverts the signal: GPIO HIGH -> relay ON
// ======================================
#define RELAY_ON  HIGH
#define RELAY_OFF LOW

// ======================================
// PUMP PROTECTION (adjust to your tank size)
// ======================================
const unsigned long PUMP_MAX_RUN_MS  = 60000UL;  // force stop after 60 s
const unsigned long PUMP_COOLDOWN_MS = 10000UL;  // wait 10 s before restart (also applies for 10 s after boot)

// ======================================
// SYSTEM VARIABLES
// ======================================
bool rainDetected = false;
bool pumpRunning  = false;

int rainADC  = 0;
int waterADC = 0;

unsigned long pumpStartMs = 0;
unsigned long pumpStopMs  = 0;

String systemStatus = "INITIALIZING";

// ======================================
// READ SENSOR AVERAGE
// ======================================
int readAverage(int pin, int samples) {
  long total = 0;
  for (int i = 0; i < samples; i++) {
    total += analogRead(pin);
    delay(5);
  }
  return total / samples;
}

// ======================================
// PUMP CONTROL (acts and prints only on change)
// ======================================
void pumpON() {
  if (pumpRunning) return;
  digitalWrite(RELAY_PIN, RELAY_ON);
  pumpRunning = true;
  pumpStartMs = millis();
  Serial.println("PUMP: ON");
}

void pumpOFF() {
  if (!pumpRunning) return;
  digitalWrite(RELAY_PIN, RELAY_OFF);
  pumpRunning = false;
  pumpStopMs = millis();
  Serial.println("PUMP: OFF");
}

// ======================================
// RAIN DETECTION (with hysteresis)
// ======================================
void updateRainStatus() {
  if (rainADC < RAIN_WET_THRESHOLD) {
    rainDetected = true;
  } else if (rainADC > RAIN_DRY_THRESHOLD) {
    rainDetected = false;
  }
  // Between thresholds: keep previous state
}

// ======================================
// AUTOMATION LOGIC
// ======================================
void controlPump() {

  // No rain -> pump OFF
  if (!rainDetected) {
    pumpOFF();
    systemStatus = "NO RAIN";
    return;
  }

  // Pump running: check limits
  if (pumpRunning) {
    if (millis() - pumpStartMs >= PUMP_MAX_RUN_MS) {
      pumpOFF();
      systemStatus = "MAX RUN STOP";
    } else if (waterADC <= WATER_LOW_THRESHOLD) {
      pumpOFF();
      systemStatus = "LEVEL LOW";
    } else {
      systemStatus = "TRANSFERRING";
    }
    return;
  }

  // Pump off: enforce cooldown before any restart
  if (millis() - pumpStopMs < PUMP_COOLDOWN_MS) {
    systemStatus = "COOLDOWN";
    return;
  }

  // Pump off and cooled down: start if water is high
  if (waterADC >= WATER_HIGH_THRESHOLD) {
    pumpON();
    systemStatus = "WATER HIGH";
  } else {
    systemStatus = "COLLECTING";
  }
}

// ======================================
// OLED DISPLAY
// ======================================
void updateOLED() {
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);

  display.setCursor(0, 0);
  display.println("SMART RAIN SYSTEM");
  display.drawLine(0, 10, 127, 10, SSD1306_WHITE);

  display.setCursor(0, 14);
  display.print("Rain: ");
  display.println(rainDetected ? "DETECTED" : "NO RAIN");

  display.setCursor(0, 24);
  display.print("Rain ADC: ");
  display.println(rainADC);

  display.setCursor(0, 34);
  display.print("Water ADC: ");
  display.println(waterADC);

  display.setCursor(0, 44);
  display.print("Pump: ");
  display.println(pumpRunning ? "ON" : "OFF");

  display.setCursor(0, 54);
  display.print("Status: ");
  display.println(systemStatus);

  display.display();
}

// ======================================
// SETUP
// ======================================
void setup() {

  // Set the relay level BEFORE enabling the output so it never glitches ON at boot
  digitalWrite(RELAY_PIN, RELAY_OFF);
  pinMode(RELAY_PIN, OUTPUT);
  pumpRunning = false;
  pumpStopMs = millis();   // starts the boot cooldown

  Serial.begin(115200);
  delay(1000);

  pinMode(RAIN_SENSOR_PIN, INPUT);
  pinMode(WATER_SENSOR_PIN, INPUT);
  analogReadResolution(12);

  Wire.begin(OLED_SDA, OLED_SCL);

  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDRESS)) {
    Serial.println("OLED initialization failed!");
  } else {
    Serial.println("OLED initialized successfully!");
    display.clearDisplay();
    display.setTextSize(1);
    display.setTextColor(SSD1306_WHITE);
    display.setCursor(0, 0);
    display.println("SMART RAIN SYSTEM");
    display.setCursor(0, 25);
    display.println("System Starting...");
    display.display();
  }

  Serial.println("==============================");
  Serial.println("SMART RAINWATER SYSTEM");
  Serial.println("SYSTEM STARTED");
  Serial.println("==============================");

  delay(2000);
}

// ======================================
// MAIN LOOP
// ======================================
void loop() {

  rainADC  = readAverage(RAIN_SENSOR_PIN, 10);
  waterADC = readAverage(WATER_SENSOR_PIN, 10);

  updateRainStatus();
  controlPump();
  updateOLED();

  Serial.print("Rain ADC: ");
  Serial.print(rainADC);
  Serial.print(" | Rain: ");
  Serial.print(rainDetected ? "YES" : "NO");
  Serial.print(" | Water ADC: ");
  Serial.print(waterADC);
  Serial.print(" | Pump: ");
  Serial.print(pumpRunning ? "ON" : "OFF");
  Serial.print(" | Status: ");
  Serial.println(systemStatus);

  delay(700);
}