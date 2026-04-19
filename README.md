# 🛰️ AI Satellite Image Disaster Detector

A full-stack **MERN + Python AI** application that uses computer vision to detect environmental disasters (Floods, Wildfires, Deforestation) in satellite imagery.

---

## 📁 Project Structure

```
AI Satellite/
├── backend/              # Node.js + Express API
│   ├── controllers/
│   │   ├── detectController.js
│   │   └── historyController.js
│   ├── models/
│   │   └── Analysis.js       # Mongoose schema
│   ├── routes/
│   │   ├── detect.js
│   │   └── history.js
│   ├── uploads/              # Uploaded & processed images
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/             # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dropzone.jsx
│   │   │   ├── HistoryCard.jsx
│   │   │   ├── ImageComparison.jsx
│   │   │   ├── LoadingOverlay.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   └── SeverityChart.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   └── History.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── vite.config.js
│
└── ai-service/           # Python OpenCV AI service
    ├── detect.py
    └── requirements.txt
```

---

## ⚙️ Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18 |
| npm | ≥ 9 |
| Python | ≥ 3.9 |
| MongoDB | Running locally on port 27017 |

---

## 🚀 Setup & Run

### 1. Clone / open the project

```bash
cd "d:\Desktop\AI Satellite"
```

### 2. Install Python dependencies

```bash
pip install opencv-python numpy
```

### 3. Start MongoDB

Make sure MongoDB is running locally:
```bash
mongod
# or use MongoDB Compass / MongoDB as a Windows service
```

### 4. Start the Backend

```bash
cd backend
npm install        # first time only
npm run dev        # starts on http://localhost:5000
```

### 5. Start the Frontend

```bash
cd frontend
npm install        # first time only
npm run dev        # starts on http://localhost:5173
```

### 6. Open the App

Navigate to **http://localhost:5173** in your browser.

---

## 🔬 How Detection Works

The Python script `ai-service/detect.py` uses **OpenCV** to:

1. Convert the image to **HSV color space**
2. Apply channel masks:
   - **Flood** → Blue/teal pixel concentration (water reflectance)
   - **Fire** → Red/orange/yellow high-saturation pixels
   - **Deforestation** → Low green ratio + high brown/bare-soil ratio
3. Score each disaster type and pick the dominant one
4. Draw **contour overlays** and **bounding boxes** on a copy of the image
5. Return JSON:

```json
{
  "disaster_type": "Flood",
  "confidence": 78.4,
  "severity": "High",
  "description": "Flood detected covering approximately 17.3% of the visible area...",
  "affected_area_percent": 17.3,
  "processed_image_path": "uploads/processed_upload-123.jpg"
}
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/detect` | Upload image, run AI analysis |
| GET | `/api/history` | Fetch last 20 analyses |
| DELETE | `/api/history/:id` | Delete a record |
| GET | `/uploads/:filename` | Serve uploaded images |

---

## 🗄️ MongoDB Schema

```js
{
  imagePath:            String,   // relative path to uploaded image
  originalFilename:     String,
  disasterType:         Enum['Flood','Fire','Deforestation','None Detected'],
  confidence:           Number,   // 0–100
  severity:             Enum['Low','Medium','High','Critical'],
  description:          String,
  affectedAreaPercent:  Number,
  processedImagePath:   String,   // path to overlay image
  createdAt:            Date,     // auto (Mongoose timestamps)
  updatedAt:            Date,
}
```

---

## 🎨 Frontend Features

- **Drag-and-drop** image upload with preview
- **AI analysis results card** with confidence progress bar
- **Before/After comparison slider** (drag handle)
- **Donut chart** showing affected area %
- **History page** with stats dashboard + delete support
- Dark space-themed UI with glassmorphism & micro-animations

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS v4 |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Node.js + Express 5 |
| Database | MongoDB + Mongoose |
| File Upload | Multer |
| AI Service | Python + OpenCV |
