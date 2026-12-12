const API_URL = 'https://wind-power-forecasting-backend.onrender.com';

let forecastChart = null;
let currentHistoricalWindow = '7d';
window.activeModel = 'xgboost';

function windowLabel(windowValue) {
    switch (windowValue) {
        case '7d': return 'Last 7 Days';
        case '30d': return 'Last 30 Days';
        case '90d': return 'Last 90 Days';
        case 'all': return 'Full History';
        default: return windowValue;
    }
}

function renderWeatherSummary(weather) {
    const weatherSummary = document.getElementById('weatherSummary');
    if (!weatherSummary) {
        return;
    }

    if (!weather) {
        weatherSummary.innerHTML = `
            <div class="result-placeholder">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Weather data is currently unavailable.</p>
            </div>
        `;
        return;
    }

    weatherSummary.innerHTML = `
        <div style="display: grid; gap: 16px; width: 100%;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
                <div>
                    <div style="color: var(--text-muted); font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.04em;">Location</div>
                    <div style="font-size: 1.4rem; font-weight: 700; color: var(--text-primary);">${weather.city}${weather.country ? `, ${weather.country}` : ''}</div>
                </div>
                <div style="text-align: right;">
                    <div style="font-size: 0.9rem; color: var(--text-muted);">Condition</div>
                    <div style="font-size: 1.1rem; font-weight: 700; color: var(--text-primary);">${weather.description}</div>
                </div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 14px;">
                <div style="padding: 14px; border-radius: 14px; background: rgba(59, 130, 246, 0.08); border: 1px solid rgba(59, 130, 246, 0.16);">
                    <div style="font-size: 0.8rem; text-transform: uppercase; color: var(--text-muted);">Temperature</div>
                    <div style="font-size: 1.3rem; font-weight: 700; color: var(--text-primary);">${weather.temperature_c}°C</div>
                </div>
                <div style="padding: 14px; border-radius: 14px; background: rgba(34, 197, 94, 0.08); border: 1px solid rgba(34, 197, 94, 0.16);">
                    <div style="font-size: 0.8rem; text-transform: uppercase; color: var(--text-muted);">Feels like</div>
                    <div style="font-size: 1.3rem; font-weight: 700; color: var(--text-primary);">${weather.feels_like_c}°C</div>
                </div>
                <div style="padding: 14px; border-radius: 14px; background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.16);">
                    <div style="font-size: 0.8rem; text-transform: uppercase; color: var(--text-muted);">Humidity</div>
                    <div style="font-size: 1.3rem; font-weight: 700; color: var(--text-primary);">${weather.humidity}%</div>
                </div>
                <div style="padding: 14px; border-radius: 14px; background: rgba(99, 102, 241, 0.08); border: 1px solid rgba(99, 102, 241, 0.16);">
                    <div style="font-size: 0.8rem; text-transform: uppercase; color: var(--text-muted);">Wind</div>
                    <div style="font-size: 1.3rem; font-weight: 700; color: var(--text-primary);">${weather.wind_speed_m_s} m/s</div>
                </div>
            </div>
        </div>
    `;
}

async function loadWeatherSummary() {
    const weatherSummary = document.getElementById('weatherSummary');
    if (!weatherSummary) {
        return;
    }

    weatherSummary.innerHTML = `
        <div class="result-placeholder">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Loading weather summary...</p>
        </div>
    `;

    try {
        const response = await fetch(`${API_URL}/weather`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Unable to load weather data');
        }

        renderWeatherSummary(data);
    } catch (error) {
        weatherSummary.innerHTML = `
            <div class="result-placeholder">
                <i class="fas fa-exclamation-triangle"></i>
                <p>${error.message}</p>
            </div>
        `;
    }
}

// Enhanced Chart Initialization
function initChart() {
    const ctx = document.getElementById('forecastChart').getContext('2d');
    forecastChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'XGBoost Forecast',
                    data: [],
                    borderColor: '#6380ed',
                    backgroundColor: 'rgba(99, 128, 237, 0.04)',
                    borderWidth: 4,
                    fill: false,
                    tension: 0.1,
                    pointStyle: 'circle',
                    pointBackgroundColor: '#6380ed',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHitRadius: 12,
                    pointHoverRadius: 6,
                },
                {
                    label: 'LSTM Forecast',
                    data: [],
                    borderColor: '#e27396',
                    backgroundColor: 'rgba(226, 115, 150, 0.04)',
                    borderWidth: 4,
                    fill: false,
                    tension: 0.1,
                    pointStyle: 'circle',
                    pointBackgroundColor: '#e27396',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHitRadius: 12,
                    pointHoverRadius: 6,
                },
                {
                    label: 'Actual Power',
                    data: [],
                    borderColor: '#43b978',
                    backgroundColor: 'rgba(67, 185, 120, 0.04)',
                    borderWidth: 4,
                    fill: false,
                    tension: 0.1,
                    pointStyle: 'circle',
                    pointBackgroundColor: '#43b978',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHitRadius: 12,
                    pointHoverRadius: 6,
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            layout: {
                padding: {
                    top: 10,
                    right: 20,
                    bottom: 8,
                    left: 4
                }
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        boxWidth: 12,
                        boxHeight: 12,
                        padding: 18,
                        font: {
                            size: 14,
                            weight: '500'
                        }
                    }
                },
                title: {
                    display: true,
                    text: 'Wind Power Forecast Performance',
                    font: {
                        size: 20,
                        weight: '700'
                    },
                    padding: {
                        top: 8,
                        bottom: 42
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                    borderWidth: 1,
                    cornerRadius: 8,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${context.parsed.y} kW`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    min: 0,
                    max: 4000,
                    border: {
                        color: 'rgba(16, 42, 67, 0.12)'
                    },
                    title: {
                        display: true,
                        text: 'Power (kW)',
                        font: {
                            size: 18,
                            weight: '500'
                        }
                    },
                    grid: {
                        display: false,
                        drawTicks: true
                    },
                    ticks: {
                        padding: 12,
                        stepSize: 500,
                        font: {
                            size: 14
                        }
                    }
                },
                x: {
                    border: {
                        color: 'rgba(16, 42, 67, 0.12)'
                    },
                    title: {
                        display: true,
                        text: 'Date/Time',
                        font: {
                            size: 18,
                            weight: '500'
                        }
                    },
                    grid: {
                        display: false
                    },
                    ticks: {
                        autoSkip: true,
                        maxTicksLimit: 36,
                        maxRotation: 50,
                        minRotation: 50,
                        padding: 12,
                        font: {
                            size: 13
                        },
                        callback: function(value) {
                            const label = this.getLabelForValue(value);
                            const parsedDate = new Date(label);

                            if (!Number.isNaN(parsedDate.getTime())) {
                                const year = parsedDate.getFullYear();
                                const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
                                const day = String(parsedDate.getDate()).padStart(2, '0');
                                const hour = String(parsedDate.getHours()).padStart(2, '0');
                                const minute = String(parsedDate.getMinutes()).padStart(2, '0');

                                return `${year}-${month}-${day} ${hour}:${minute}`;
                            }

                            return label;
                        }
                    }
                }
            },
            animation: {
                duration: 1200,
                easing: 'easeInOutQuart'
            }
        }
    });
}

// Update chart with historical data
async function updateChart(windowValue = '7d') {
    try {
        currentHistoricalWindow = windowValue;
        const response = await fetch(`${API_URL}/historical?window=${windowValue}`);
        const data = await response.json();

        forecastChart.data.labels = data.timestamps;
        forecastChart.data.datasets[0].data = data.xgboost_forecasts || data.forecasts;
        forecastChart.data.datasets[1].data = data.lstm_forecasts || [];
        forecastChart.data.datasets[2].data = data.actuals;
        forecastChart.options.plugins.title.text = `Wind Power Forecast Performance — ${windowLabel(windowValue)}`;
        forecastChart.update();
        updateAnalyticsSummary(data);
        setActiveRangeButton(windowValue);
    } catch (error) {
        console.log('Chart data not available yet', error);
        updateAnalyticsSummary(null);
    }
}

function setActiveRangeButton(windowValue) {
    const buttons = document.querySelectorAll('.chart-range-controls .range-button');
    buttons.forEach(button => {
        if (button.dataset.window === windowValue) {
            button.classList.add('active');
        } else {
            button.classList.remove('active');
        }
    });
}

function setupHistoricalRangeButtons() {
    const buttons = document.querySelectorAll('.chart-range-controls .range-button');
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const windowValue = button.dataset.window;
            if (windowValue && windowValue !== currentHistoricalWindow) {
                updateChart(windowValue);
            }
        });
    });
}

function updateAnalyticsSummary(data) {
    const chartStatus = document.getElementById('chartStatus');
    const chartUpdatedAt = document.getElementById('chartUpdatedAt');
    const metricDataPoints = document.getElementById('metricDataPoints');
    const metricAverageGap = document.getElementById('metricAverageGap');
    const metricPeakActual = document.getElementById('metricPeakActual');
    const metricLatestReading = document.getElementById('metricLatestReading');

    if (!chartStatus) {
        return;
    }

    const hasData = data &&
        Array.isArray(data.timestamps) &&
        Array.isArray(data.actuals) &&
        data.timestamps.length > 0;

    if (!hasData) {
        chartStatus.textContent = 'Unavailable';
        if (chartUpdatedAt) {
            chartUpdatedAt.textContent = `Backend data unavailable at ${new Date().toLocaleTimeString()}`;
        }
        return;
    }

    let forecasts = data.forecasts || [];
    if (window.activeModel === 'lstm' && data.lstm_forecasts) {
        forecasts = data.lstm_forecasts;
    } else if (window.activeModel === 'ensemble' && data.xgboost_forecasts && data.lstm_forecasts) {
        forecasts = data.xgboost_forecasts.map((xgb, i) => 0.8 * xgb + 0.2 * (data.lstm_forecasts[i] || xgb));
    } else if (data.xgboost_forecasts) {
        forecasts = data.xgboost_forecasts;
    }

    const actuals = data.actuals.map(Number).filter(Number.isFinite);
    const parsedForecasts = forecasts.map(Number).filter(Number.isFinite);
    const pairedLength = Math.min(actuals.length, parsedForecasts.length);
    const averageGap = pairedLength
        ? actuals.slice(0, pairedLength).reduce((total, actual, index) => total + Math.abs(actual - parsedForecasts[index]), 0) / pairedLength
        : 0;
    const peakActual = actuals.length ? Math.max(...actuals) : 0;
    const latestTimestamp = new Date(data.timestamps[data.timestamps.length - 1]);

    chartStatus.textContent = 'Live';
    metricDataPoints.textContent = data.timestamps.length.toLocaleString();
    metricAverageGap.textContent = `${Math.round(averageGap).toLocaleString()} kW`;
    metricPeakActual.textContent = `${Math.round(peakActual).toLocaleString()} kW`;
    metricLatestReading.textContent = Number.isNaN(latestTimestamp.getTime())
        ? 'Current'
        : latestTimestamp.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

    if (chartUpdatedAt) {
        chartUpdatedAt.textContent = `Updated ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
}

// Notification System
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            <span>${message}</span>
        </div>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.5s ease-in forwards';
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}

// Enhanced Prediction Display
async function predictSingle(event) {
    event.preventDefault();

    // Add loading state to button
    const submitBtn = document.querySelector('#forecastForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Predicting...';
    submitBtn.disabled = true;

    const requestData = {
        wind_speed: parseFloat(document.getElementById('windSpeed').value),
        theoretical_power: parseFloat(document.getElementById('theoreticalPower').value),
        wind_direction: parseFloat(document.getElementById('windDirection').value),
        timestamp: document.getElementById('timestamp').value,
        last_power: parseFloat(document.getElementById('lastPower').value),
        last_power_lag2: null,
        last_power_lag6: null
    };

    // Basic input validation to avoid sending NaN/null for required numeric fields
    const requiredNumbers = [
        { name: 'Wind Speed', value: requestData.wind_speed },
        { name: 'Theoretical Power', value: requestData.theoretical_power },
        { name: 'Wind Direction', value: requestData.wind_direction },
        { name: 'Last Power Output', value: requestData.last_power }
    ];

    for (const field of requiredNumbers) {
        if (field.value === null || field.value === undefined || Number.isNaN(field.value)) {
            showNotification(`${field.name} is required and must be a number.`, 'error');
            // Reset button state and abort
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            resultDiv.innerHTML = '';
            return;
        }
    }

    if (!requestData.timestamp) {
        showNotification('Timestamp is required.', 'error');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        resultDiv.innerHTML = '';
        return;
    }

    // Show loading state
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = '<div class="loading">Analyzing wind conditions...</div>';

    try {
        const response = await fetch(`${API_URL}/predict?model_type=${window.activeModel || 'xgboost'}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestData)
        });

        const result = await response.json();

        if (response.ok) {
            // Display result with animation
            resultDiv.innerHTML = `
                <div class="prediction-value success">${result.predicted_power_kw.toFixed(1)} <span class="prediction-unit">kW</span></div>
                <div style="margin-top: 15px; color: var(--text-secondary); font-size: 14px; width: 100%; text-align: center;">
                    <i class="fas fa-calendar-alt"></i> ${new Date(result.timestamp).toLocaleString()}
                </div>
                <div style="margin-top: 10px; font-size: 13px; color: var(--text-light); display: flex; flex-wrap: wrap; gap: 10px 18px; justify-content: center; width: 100%;">
                    <span><i class="fas fa-wind"></i> ${result.wind_speed} m/s</span>
                    <span><i class="fas fa-bolt"></i> ${requestData.theoretical_power} kWh</span>
                    <span><i class="fas fa-compass"></i> ${requestData.wind_direction}°</span>
                </div>
            `;

            showNotification('Prediction completed successfully!', 'success');

            // Add visual feedback to the card
            resultDiv.closest('.card').classList.add('active');
            setTimeout(() => {
                resultDiv.closest('.card').classList.remove('active');
            }, 2000);

        } else {
            throw new Error(result.detail || 'Prediction failed');
        }

    } catch (error) {
        resultDiv.innerHTML = `
            <div style="color: #e53e3e; text-align: center; padding: 20px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 2rem; margin-bottom: 10px;"></i><br>
                <strong>Error:</strong> ${error.message}<br>
                <small style="color: var(--text-light);">Make sure the backend server is running on ${API_URL}</small>
            </div>
        `;
        showNotification('Prediction failed. Please try again.', 'error');
    } finally {
        // Reset button state
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// Enhanced Batch Forecast
async function batchForecast() {
    const batchBtn = document.getElementById('batchForecastBtn');
    const batchResultsDiv = document.getElementById('batchResults');

    // Disable button and show loading
    const originalText = batchBtn.innerHTML;
    batchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
    batchBtn.disabled = true;

    batchResultsDiv.innerHTML = '<div class="loading">Analyzing weather patterns for next 24 hours...</div>';

    const currentTime = new Date();
    const forecasts = [];

    // Generate more realistic forecast data
    let lastPower = 1850; // Default or simulated starting value
    for (let i = 1; i <= 24; i++) {
        const forecastTime = new Date(currentTime.getTime() + i * 60 * 60 * 1000);

        // Simulate varying wind conditions throughout the day
        const hour = forecastTime.getHours();
        let baseWindSpeed = 5 + Math.sin((hour - 6) * Math.PI / 12) * 3; // Peak at noon
        baseWindSpeed = Math.max(3, Math.min(12, baseWindSpeed + (Math.random() - 0.5) * 2));

        // Optionally, update lastPower for each step if you want a rolling simulation
        forecasts.push({
            wind_speed: Math.round(baseWindSpeed * 10) / 10,
            theoretical_power: 2000 + Math.random() * 500,
            wind_direction: 180 + Math.random() * 90,
            timestamp: forecastTime.toISOString(),
            last_power: lastPower
        });
    }

    try {
        const response = await fetch(`${API_URL}/predict/batch?model_type=${window.activeModel || 'xgboost'}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ data: forecasts })
        });

        const results = await response.json();

        if (response.ok) {
            // Display results with enhanced styling
            batchResultsDiv.innerHTML = `
                <div style="text-align: center; margin-bottom: 20px; padding: 15px; background: var(--glass-bg); border-radius: 12px;">
                    <i class="fas fa-chart-line" style="font-size: 2.2rem; color: #2563eb; margin-bottom: 10px;"></i><br>
                    <strong style="color: var(--text-primary); font-size: clamp(1.3rem, 4vw, 2rem);">24-Hour Wind Power Forecast</strong><br>
                    <small style="color: var(--text-light); font-size: 0.95rem;">Generated ${new Date().toLocaleString()}</small>
                </div>
                ${results.predictions.map((pred, index) => `
                    <div class="forecast-item" style="animation: fadeInUp 0.5s ease-out ${index * 0.05}s both;">
                        <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
                            <i class="fas fa-clock" style="color: var(--text-light); flex-shrink: 0;"></i>
                            <span class="forecast-time">${new Date(pred.timestamp).toLocaleString()}</span>
                        </div>
                        <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 10px 15px;">
                            <span class="forecast-power">${pred.predicted_power_kw.toFixed(1)} kW</span>
                            <span style="color: var(--text-light); font-size: 0.9rem;">
                                <i class="fas fa-wind"></i> ${pred.wind_speed} m/s
                            </span>
                        </div>
                    </div>
                `).join('')}
            `;

            showNotification('24-hour forecast generated successfully!', 'success');
        } else {
            throw new Error('Batch forecast failed');
        }

    } catch (error) {
        batchResultsDiv.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #e53e3e;">
                <i class="fas fa-exclamation-triangle" style="font-size: 2rem; margin-bottom: 10px;"></i><br>
                <strong>Batch forecast failed:</strong> ${error.message}
            </div>
        `;
        showNotification('Batch forecast failed. Please try again.', 'error');
    } finally {
        // Reset button state
        batchBtn.innerHTML = originalText;
        batchBtn.disabled = false;
    }
}

// Event listeners
const forecastForm = document.getElementById('forecastForm');
if (forecastForm) {
    forecastForm.addEventListener('submit', predictSingle);
}

const batchForecastBtn = document.getElementById('batchForecastBtn');
if (batchForecastBtn) {
    batchForecastBtn.addEventListener('click', batchForecast);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    const chartCanvas = document.getElementById('forecastChart');
    if (chartCanvas) {
        initChart();
        setupHistoricalRangeButtons();
        updateChart(currentHistoricalWindow); // Load historical data for the chart
    }

    const timestampInput = document.getElementById('timestamp');
    if (timestampInput) {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        timestampInput.value = now.toISOString().slice(0, 16);
    }

    loadWeatherSummary();

    // Model Selection Buttons
    const modelButtons = document.querySelectorAll('.model-select-btn');
    modelButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            modelButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            window.activeModel = btn.dataset.model;
            updateDashboardMetrics(window.activeModel);
            
            // If historical chart is present, redraw and recalculate analytics summary
            if (forecastChart) {
                updateChart(currentHistoricalWindow);
            }
        });
    });

    // Check backend health
    fetch(`${API_URL}/health`)
        .then(response => response.json())
        .then(data => {
            console.log('Backend status:', data);
        })
        .catch(error => {
            console.error('Backend not running:', error);
            const resultDiv = document.getElementById('result');
            if (resultDiv) {
                resultDiv.innerHTML = `
                    <div style="color: orange;">
                        ⚠️ Backend server not running. Start it with: python backend/app.py
                    </div>
                `;
            }
        });
});

function updateDashboardMetrics(model) {
    const accuracyCard = document.querySelector('.summary-card:nth-child(1) strong');
    const maeCard = document.querySelector('.summary-card:nth-child(2) strong');
    const r2Card = document.querySelector('.summary-card:nth-child(3) strong');
    
    if (!accuracyCard || !maeCard || !r2Card) return;
    
    if (model === 'lstm') {
        accuracyCard.textContent = '96.2%';
        maeCard.textContent = '138.2 kW';
        r2Card.textContent = '0.972';
    } else if (model === 'ensemble') {
        accuracyCard.textContent = '97.8%';
        maeCard.textContent = '88 kW';
        r2Card.textContent = '0.986';
    } else {
        // default xgboost
        accuracyCard.textContent = '97.5%';
        maeCard.textContent = '90 kW';
        r2Card.textContent = '0.984';
    }
}
