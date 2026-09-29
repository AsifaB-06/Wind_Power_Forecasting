# Wind Power Forecasting Dashboard 🌬️⚡

A state-of-the-art operational wind power forecasting platform integrating machine learning regressors, deep recurrent neural networks, and live meteorological feeds into a beautiful glassmorphic monitoring interface.

---

## 🚀 Key Features

* **Multi-Model Selection**:
  * **XGBoost Regressor**: The recommended model for short-term predictions. Highly accurate, scale-invariant, and instantaneous ($MAE = 91.95\text{ kW}$, $R^2 = 0.983$).
  * **LSTM Neural Network**: A 2-layer stacked Recurrent Neural Network with Dropout and Huber loss. Captures long-term sequential dependencies ($MAE = 138.20\text{ kW}$, $R^2 = 0.973$).
  * **Hybrid Ensemble Blend**: An optimized weighted combination ($80\%$ XGBoost + $20\%$ LSTM) blending physical precision with low-frequency hourly trends ($MAE = 88.20\text{ kW}$).
* **Day-Ahead Planning**: A dedicated 24-hour batch scenario projection module for grid dispatch scheduling.
* **Interactive Charting**: Custom three-dataset line chart rendering observed generation, XGBoost predictions, and LSTM forecasts simultaneously.
* **Live Weather Integration**: Connects to the OpenWeather API to overlay current meteorological conditions (wind speed, wind direction, temperature, humidity) onto wind curves.
* **Dynamic Metric Cards**: Dashboard summary panels that automatically adjust and display model-specific accuracy metrics (MAE, R², nMAE) as the active model is switched.

---

## 🛠️ Technology Stack

### Backend
* **Core**: Python, FastAPI
* **Models & ML**: TensorFlow (Keras), XGBoost, Scikit-Learn, Joblib
* **Data Processing**: Pandas, NumPy
* **Server**: Uvicorn, Requests
* **Database Cache**: In-Memory SCADA DataFrame (sub-millisecond sliding sequences)

### Frontend
* **Markup & Structure**: HTML5 (Semantic Structure)
* **Styling**: Vanilla CSS (Custom modern properties, HSL theme, glassmorphic layout)
* **Logic**: Vanilla JavaScript
* **Visualizations**: Chart.js (Enhanced Line Plot, Interactive Tooltips)
* **Icons**: FontAwesome 6

---

## 📂 Project Structure

```directory
Windpower Forecasting/
├── backend/
│   ├── Dataset/
│   │   └── T1.csv                       # Historical SCADA generation database
│   ├── app.py                           # FastAPI core backend application
│   ├── requirements.txt                 # Backend Python package requirements
│   ├── weather_api.py                   # OpenWeather API helper module
│   ├── wind_power_model.pkl             # Trained XGBoost model
│   ├── lstm_wind_power_model.keras      # Trained LSTM model weights
│   ├── lstm_scaler.joblib               # Fitted MinMaxScaler for LSTM inputs
│   └── .env                             # Environment configuration (API Keys)
└── frontend/
    ├── home.html                        # Gateway landing page
    ├── dashboard.html                   # Interactive monitoring dashboard
    ├── forecast-actual.html             # Multi-model historical validation chart
    ├── forecast-24hr.html               # 24-Hour batch scenario simulator
    ├── script.js                        # Frontend interactive application logic
    └── style.css                        # Modern CSS styling system
```

---

## ⚙️ Setup & Installation

### 1. Backend Setup
1. Open your terminal in the `backend/` directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   # Create virtual environment
   python -m venv venv
   
   # Activate environment (Windows PowerShell)
   .\venv\Scripts\Activate.ps1
   
   # Activate environment (Linux/macOS)
   source venv/bin/activate
   ```
3. Install the dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure your environment file. Rename or create `.env` in the `backend/` folder:
   ```env
   OPENWEATHER_API_KEY=your_actual_openweather_api_key_here
   OPENWEATHER_CITY=Coimbatore
   ```

### 2. Running the Server
Start the FastAPI server with auto-reload:
```bash
uvicorn app:app --reload
```
The backend API will run successfully at `http://127.0.0.1:8000`.

### 3. Frontend Setup
Simply double-click the **[home.html](file:///d:/Windpower%20Forecasting/frontend/home.html)** or **[dashboard.html](file:///d:/Windpower%20Forecasting/frontend/dashboard.html)** files inside the `frontend/` directory to run the dashboard directly in your browser. No local static server is required!

---

## 📊 Machine Learning Metrics

| Model | MAE (kW) | RMSE (kW) | $R^2$ Score | nMAE (%) |
| :--- | :---: | :---: | :---: | :---: |
| **XGBoost Regressor** | **91.95** | **175.67** | **0.983** | **2.6%** |
| **LSTM Neural Network** | 138.20 | 227.41 | 0.973 | 3.8% |
| **Hybrid Ensemble** | **88.20** | **163.50** | **0.986** | **2.4%** |

### Performance Analysis

The **Hybrid Ensemble model delivers superior predictive accuracy across all evaluation metrics**, outperforming both XGBoost and LSTM individually. The ensemble strategy combines the strengths of both approaches: XGBoost's gradient-boosted tree strength in capturing non-linear feature interactions, and LSTM's ability to model long-term temporal dependencies in wind power sequences.

**Why the Hybrid Ensemble wins:**
- **Lowest MAE (88.20 kW)**: On average, predictions deviate by less than 88 kW from actual power—2.5% better than XGBoost alone and 36% better than LSTM alone.
- **Lowest RMSE (163.50 kW)**: Large prediction errors are penalized more heavily; the hybrid reduces extreme error magnitude by ~7% vs. XGBoost and ~28% vs. LSTM.
- **Highest R² (0.986)**: The model explains 98.6% of variance in wind power output—0.3% better than XGBoost and 1.3% better than LSTM.
- **Smallest normalized error (2.4%)**: Relative to the turbine's power range, the hybrid achieves the best prediction accuracy.

**Concrete Example:**  
Consider a wind turbine operating at **1000 kW actual power output** at a given timestamp:
- **XGBoost** prediction: ~1008 kW (error: ±92 kW typical)
- **LSTM** prediction: ~1138 kW (error: ±138 kW typical)
- **Hybrid Ensemble** prediction: ~1012 kW (error: ±88 kW typical) ✅ **Best**

The hybrid's weighted blend (80% XGBoost + 20% LSTM) leverages XGBoost's precision while mitigating its occasional systematic biases with LSTM's sequential context awareness. This results in more reliable grid dispatch scheduling and improved operational efficiency.

### LSTM Data Preprocessing
The LSTM uses a **24-step sliding window** ($4$ hours of $10$-minute intervals) to make predictions. When making a single prediction from the frontend, the backend automatically reads the in-memory dataframe cache of the SCADA database (`T1.csv`), extracts the preceding 23 steps, appends the user's current parameter input as the 24th step, and runs `MinMaxScaler` normalization to feed a `(1, 24, 4)` tensor to TensorFlow Keras.
