# Smart Home Hub - Domain Context

## Glossary

### Core Entities

- **Device**: Physical or virtual smart hardware managed by the hub.
  - `SmartBulb`: Controllable light source (State: On/Off, Brightness 0-100%, Color Temp, RGB).
  - `SmartPlug`: Power socket switch (State: On/Off, Current Power: Watts, Total Energy: kWh).
  - `DoorSensor`: Binary security sensor (State: Closed, Open, Tampered).
  - `Camera`: Live video surveillance device with multi-brand protocol adapter (Models: RTSP, WebRTC, Tuya, Hikvision, Xiaomi, Eufy).

- **Room / Zone**: Logical grouping of devices based on physical location inside the home (e.g., Living Room, Front Door, Bedroom, Kitchen).

- **Scene / Automation**: Predefined batch actions triggered manually or via sensor events (e.g., `Leave Home`, `Welcome Home`, `Good Night`, `Movie Time`).

- **Security Alert Zone**: Real-time aggregated home status banner that surfaces critical anomalies (e.g. doors left open, motion detected). Four prototype alert variants share collapse/expand behavior.

- **Theme Mode**: UI display mode (`Light` / `Dark`).
