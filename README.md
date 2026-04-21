<div align="center">

# 🏥 MethxAI 2.0

### *Where Artificial Intelligence Meets Critical Care*

> **Redefining medication access with a smart, AI-powered vending machine that monitors, analyzes, and dispenses — all in real time.**

[![Made with React](https://img.shields.io/badge/Frontend-React-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?style=flat-square&logo=nodedotjs)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?style=flat-square&logo=mongodb)](https://mongodb.com/)
[![ESP32](https://img.shields.io/badge/Hardware-ESP32-E7352C?style=flat-square&logo=espressif)](https://espressif.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

</div>

---

## 🚨 The Problem

Healthcare systems across the world are strained. Patients in rural and semi-urban areas face:

- ❌ **No 24/7 access** to pharmacies or medical staff
- ❌ **Dangerous drug interactions** from self-medication
- ❌ **Expired or counterfeit medicines** dispensed without verification
- ❌ **No real-time health monitoring** before dispensing medication
- ❌ **Language & literacy barriers** preventing proper medication use

Every year, **hundreds of thousands of preventable deaths** occur due to medication errors alone. The system is broken — and we're fixing it.

---

## 💡 Our Solution

**MethxAI 2.0** is an intelligent, IoT-integrated medicine vending machine powered by AI. It doesn't just dispense pills — it **understands your health**, checks for interaction risks, verifies stock freshness, and monitors your vitals before handing you any medication.

Think of it as your **AI pharmacist, available 24/7, powered by sensors and intelligence.**

---

## ✨ Features

| Feature | Description |
|---|---|
| 💊 **Smart Medicine Dispensing** | Motor-driven spring mechanism ensures precise, contactless pill delivery |
| 🔬 **Medication Interaction Checker** | AI flags dangerous drug combinations before any dispensing occurs |
| 📅 **Expiry Tracking System** | Automated alerts when medicine batches approach or pass expiry dates |
| 🩺 **Patient Health Monitoring** | Real-time SpO2, temperature & heart rate readings via onboard sensors |
| 🎙️ **Voice Input Support** | Speech-to-text for hands-free, accessibility-first interaction |
| 👨‍⚕️ **Doctor Review & Recommendation** | AI-assisted prescription analysis with optional remote doctor review |
| 📡 **Real-time API Integration** | Live sync between hardware, backend, and frontend dashboards |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     PATIENT INTERFACE                   │
│              React Frontend (Voice + Touch)             │
└──────────────────────┬──────────────────────────────────┘
                       │ REST API
┌──────────────────────▼──────────────────────────────────┐
│                  BACKEND SERVER                         │
│         Node.js + Express + AI Processing               │
│   • Speech-to-Text    • Interaction Checker             │
│   • Expiry Validator  • Health Risk Analyzer            │
└──────┬────────────────────────────────┬─────────────────┘
       │ Mongoose ODM                   │ Serial / HTTP
┌──────▼──────────┐           ┌─────────▼─────────────────┐
│    MongoDB      │           │     ESP32 + Arduino        │
│  Patient Data   │           │  • SpO2 Sensor (MAX30102)  │
│  Medicine Stock │           │  • Temperature Sensor      │
│  Prescriptions  │           │  • Heart Rate Monitor      │
│  Expiry Records │           │  • Spring Motor Dispenser  │
└─────────────────┘           └───────────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend
- ⚛️ **React.js** — Component-based UI with real-time data rendering
- 🎙️ **Web Speech API** — Browser-native voice input support
- 📊 **Chart.js / Recharts** — Health vitals visualization

### Backend
- 🟢 **Node.js** — Asynchronous server runtime
- 🚂 **Express.js** — REST API framework
- 🤖 **AI/ML Models** — Drug interaction analysis, medical recommendations

### Database
- 🍃 **MongoDB** — NoSQL database for flexible medical records
- 🦦 **Mongoose** — Schema modeling & validation

### Hardware
- 📟 **ESP32** — Wi-Fi enabled microcontroller (main hub)
- 🔧 **Arduino** — Peripheral sensor management
- 🫀 **MAX30102** — SpO2 & heart rate sensor
- 🌡️ **DS18B20** — Digital temperature sensor
- ⚙️ **Spring Motor Mechanism** — Precise pill dispensing

---

## 🚀 Installation & Setup

### Prerequisites

- Node.js `v18+`
- MongoDB (local or Atlas URI)
- npm or yarn
- Arduino IDE (for hardware flashing)

### 1. Clone the Repository

```bash
git clone https://github.com/aniketxai/methxai-2.0.git
cd methxai-2.0
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `/backend`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
AI_API_KEY=your_ai_api_key
```

Start the server:

```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
npm start
```

The app will be live at `http://localhost:3000`

### 4. Hardware Setup

1. Open **Arduino IDE**
2. Install ESP32 board support
3. Load the firmware from `/hardware/esp32_firmware.ino`
4. Configure your Wi-Fi credentials and backend IP in the sketch
5. Flash to your ESP32 board
6. Connect sensors per the wiring diagram in `/hardware/wiring_diagram.png`

---

## 📡 API Endpoints

### Patients
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/patients/register` | Register a new patient |
| `GET` | `/api/patients/:id` | Fetch patient health records |
| `POST` | `/api/patients/vitals` | Submit real-time vitals from hardware |

### Medicine
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/medicine/stock` | Get current medicine inventory |
| `POST` | `/api/medicine/dispense` | Trigger dispensing for a prescription |
| `GET` | `/api/medicine/expiry` | List medicines approaching expiry |
| `POST` | `/api/medicine/interaction` | Check drug interaction for given medicines |

### AI & Analysis
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/ai/voice` | Process voice input and extract medication query |
| `POST` | `/api/ai/recommend` | Get AI-driven medication recommendations |
| `POST` | `/api/ai/review` | Submit prescription for doctor review queue |

---

## 🔌 Hardware Integration

MethxAI 2.0's hardware layer is built around the **ESP32 microcontroller**, which acts as the bridge between the physical world and the cloud.

### Sensor Flow

```
Patient places finger on MAX30102
         ↓
SpO2 + Heart Rate captured
         ↓
Temperature measured via DS18B20
         ↓
ESP32 packages vitals as JSON
         ↓
Sent to backend via HTTP POST
         ↓
AI analyzes safety before dispensing
         ↓
Motor trigger signal sent to Arduino
         ↓
Spring mechanism releases exact dosage
```

### Wiring Overview

- **MAX30102** → ESP32 via I2C (SDA/SCL)
- **DS18B20** → ESP32 GPIO with 4.7kΩ pull-up
- **Motor Driver (L298N)** → Arduino PWM pins
- **Arduino** ↔ **ESP32** via UART Serial

> 📁 Full wiring diagrams and PCB schematics are in the `/hardware` directory.

---

## 📸 Hardware Gallery

Get a look inside the machine that's redefining medication access.

### 🖥️ Machine Front — Dispenser & UI Panel

<img src="images/hardware_front.jpeg" alt="MethxAI 2.0 — Front View showing spring dispensers, LED-lit medicine slots and touchscreen UI panel" width="420"/>

> Spring-coil medicine dispensers (4 slots), warm LED-lit storage bay, rotary pill wheel, and the embedded touchscreen showing the **"Welcome to MethxAI"** interface with *Direct Medicine* and *Voice Assistant* options.

---

### 🔩 Machine Internal — Electronics & Wiring

<img src="images/hardware_internal.jpeg" alt="MethxAI 2.0 — Internal view showing ESP32, Arduino, motor drivers, Li-ion battery pack and sensor wiring" width="420"/>

> Inside the enclosure: ESP32 microcontroller, Arduino motor shield, L298N motor drivers, rainbow ribbon cables connecting sensors, and a Li-ion 18650 battery pack powering the entire system.

---

### 🛠️ Build Process — Hardware Assembly

<img src="images/hardware_build.jpeg" alt="MethxAI 2.0 — Hardware build session showing Arduino, ESP32, motor driver, TFT display, multimeter and battery pack on workbench" width="420"/>

> The build in action — Arduino + ESP32 stack with motor shield, TFT touchscreen being integrated, Li-ion battery pack, motor driver modules, multimeter for testing, and real medicine strips on the workbench.

---

> 📹 *Demo video coming soon.*

---

## 🔮 Future Improvements

- 🧬 **Biometric Authentication** — Fingerprint/face ID for patient verification
- 📱 **Mobile App** — React Native companion app for remote monitoring
- 🌐 **Multi-language Voice Support** — Hindi, Bengali, Tamil & more Indian languages
- 🔗 **ABHA / Ayushman Bharat Integration** — Link with national health IDs
- 🏥 **Hospital EHR Sync** — Real-time integration with hospital management systems
- 📦 **Auto Restocking Alerts** — Predict stock depletion using ML and notify admins
- 🔒 **Blockchain Prescription Logs** — Immutable audit trail for every dispensing event

---

## 👥 Team MethxAI

> *Built with passion, caffeine, and a genuine desire to fix healthcare.*

| Name | Role |
|---|---|
| **Aniket** | Full Stack Developer & Project Lead |
| *(Add teammates)* | *(Add roles)* |

📬 Reach us: [GitHub Issues](https://github.com/aniketxai/methxai-2.0/issues) | [methxai@example.com](mailto:methxai@example.com)

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**MethxAI 2.0** isn't just a vending machine. It's a step toward a world where quality healthcare is accessible to everyone — regardless of location, language, or circumstance.

*The future of medicine is smart. The future is MethxAI.*

⭐ If this project inspires you, give it a star — it means the world to us.

</div>
