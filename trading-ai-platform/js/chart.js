// ============================================
// Chart & Technical Analysis Module
// ============================================

// TradingView Widget
export function loadTradingViewWidget(containerId, symbol = 'BTCUSDT') {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
        <div class="tradingview-widget-container" style="height:100%;width:100%;">
            <div id="tradingview_chart" style="height:100%;width:100%;"></div>
        </div>
    `;

    // Load TradingView script
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/tv.js';
    script.onload = () => {
        new TradingView.widget({
            width: '100%',
            height: '100%',
            symbol: symbol,
            interval: '60',
            timezone: 'Etc/UTC',
            theme: 'dark',
            style: '1',
            locale: 'ar',
            toolbar_bg: '#1a1f3a',
            enable_publishing: false,
            allow_symbol_change: true,
            container_id: 'tradingview_chart',
            studies: [
                'RSI@tv-basicstudies',
                'MACD@tv-basicstudies',
                'MASimple@tv-basicstudies',
                'BollingerBands@tv-basicstudies',
                'FibonacciRetracement@tv-basicstudies'
            ],
            show_popup_button: true,
            popup_width: '1000',
            popup_height: '650'
        });
    };
    document.head.appendChild(script);
}

// Calculate Fibonacci Levels
export function calculateFibonacci(high, low) {
    const diff = high - low;
    return {
        level0: high,
        level236: high - (diff * 0.236),
        level382: high - (diff * 0.382),
        level500: high - (diff * 0.500),
        level618: high - (diff * 0.618),
        level786: high - (diff * 0.786),
        level1000: low
    };
}

// Calculate Pivot Points
export function calculatePivotPoints(high, low, close) {
    const pivot = (high + low + close) / 3;
    return {
        pivot: pivot,
        r1: (2 * pivot) - low,
        r2: pivot + (high - low),
        r3: high + 2 * (pivot - low),
        s1: (2 * pivot) - high,
        s2: pivot - (high - low),
        s3: low - 2 * (high - pivot)
    };
}

// Simple Moving Average
export function calculateSMA(data, period) {
    const sma = [];
    for (let i = period - 1; i < data.length; i++) {
        const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
        sma.push(sum / period);
    }
    return sma;
}

// Exponential Moving Average
export function calculateEMA(data, period) {
    const ema = [data[0]];
    const multiplier = 2 / (period + 1);

    for (let i = 1; i < data.length; i++) {
        ema.push((data[i] - ema[i - 1]) * multiplier + ema[i - 1]);
    }
    return ema;
}

// RSI Calculation
export function calculateRSI(data, period = 14) {
    const rsi = [];
    let gains = 0;
    let losses = 0;

    // First average
    for (let i = 1; i <= period; i++) {
        const change = data[i] - data[i - 1];
        if (change > 0) gains += change;
        else losses -= change;
    }

    let avgGain = gains / period;
    let avgLoss = losses / period;

    for (let i = period + 1; i < data.length; i++) {
        const change = data[i] - data[i - 1];
        if (change > 0) {
            avgGain = (avgGain * (period - 1) + change) / period;
            avgLoss = (avgLoss * (period - 1)) / period;
        } else {
            avgGain = (avgGain * (period - 1)) / period;
            avgLoss = (avgLoss * (period - 1) - change) / period;
        }

        const rs = avgGain / avgLoss;
        rsi.push(100 - (100 / (1 + rs)));
    }

    return rsi;
}

// MACD Calculation
export function calculateMACD(data, fast = 12, slow = 26, signal = 9) {
    const emaFast = calculateEMA(data, fast);
    const emaSlow = calculateEMA(data, slow);

    const macdLine = emaFast.slice(emaFast.length - emaSlow.length).map((fast, i) => fast - emaSlow[i]);
    const signalLine = calculateEMA(macdLine, signal);
    const histogram = macdLine.slice(macdLine.length - signalLine.length).map((macd, i) => macd - signalLine[i]);

    return { macdLine, signalLine, histogram };
}

// Bollinger Bands
export function calculateBollingerBands(data, period = 20, stdDev = 2) {
    const sma = calculateSMA(data, period);
    const bands = { upper: [], middle: sma, lower: [] };

    for (let i = period - 1; i < data.length; i++) {
        const slice = data.slice(i - period + 1, i + 1);
        const mean = slice.reduce((a, b) => a + b, 0) / period;
        const variance = slice.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / period;
        const std = Math.sqrt(variance);

        bands.upper.push(mean + (stdDev * std));
        bands.lower.push(mean - (stdDev * std));
    }

    return bands;
}

// Generate Technical Summary
export function generateTechnicalSummary(prices) {
    const sma20 = calculateSMA(prices, 20);
    const sma50 = calculateSMA(prices, 50);
    const rsi = calculateRSI(prices);
    const bb = calculateBollingerBands(prices);

    const currentPrice = prices[prices.length - 1];
    const currentRSI = rsi[rsi.length - 1];
    const currentSMA20 = sma20[sma20.length - 1];
    const currentSMA50 = sma50[sma50.length - 1];

    let signal = 'NEUTRAL';
    let confidence = 50;

    // Trend Analysis
    if (currentPrice > currentSMA20 && currentSMA20 > currentSMA50) {
        signal = 'BUY';
        confidence += 20;
    } else if (currentPrice < currentSMA20 && currentSMA20 < currentSMA50) {
        signal = 'SELL';
        confidence += 20;
    }

    // RSI Analysis
    if (currentRSI < 30) {
        signal = 'BUY';
        confidence += 15;
    } else if (currentRSI > 70) {
        signal = 'SELL';
        confidence += 15;
    }

    // Bollinger Bands
    const currentBB = bb.upper[bb.upper.length - 1];
    if (currentPrice > currentBB) {
        signal = 'SELL';
        confidence += 10;
    }

    return {
        signal: signal,
        confidence: Math.min(confidence, 95),
        rsi: currentRSI,
        sma20: currentSMA20,
        sma50: currentSMA50,
        price: currentPrice
    };
}

console.log('✅ Chart Module Loaded');
