// ============================================
// Gemini AI Analysis Module
// تحليل الصور والشارتات بالذكاء الاصطناعي
// ============================================

const GEMINI_API_KEY = 'AQ.Ab8RN6Jvs4qYw4BRk7Cdxpz4CIdsPCodkS0yz7rzJmWNwopjFg';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// Convert image to base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const base64 = reader.result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Analyze Chart Image
export async function analyzeChart(imageFile, timeframe = '1H') {
    try {
        const base64Image = await fileToBase64(imageFile);

        const prompt = `أنت محلل فني محترف في أسواق المال. قم بتحليل هذه الصورة للشارت التداولي بعناية شديدة.

الإطار الزمني: ${timeframe}

قم بالتحليل التالي:

1. **الاتجاه العام**: هل هو صاعد، هابط، أو جانبي؟
2. **الدعم والمقاومة**: حدد أهم مستويات الدعم والمقاومة
3. **خطوط فيبوناتشي**: إذا كانت واضحة، حدد مستوياتها
4. **القنوات السعرية**: هل يوجد قناة سعرية؟
5. **مناطق السيولة**: حدد مناطق السيولة الهامة
6. **نماذج الشموع**: هل توجد نماذج انعكاس أو استمرار؟
7. **الموشرات الفنية**: ما هي الإشارات من RSI، MACD، Moving Averages؟
8. **التوصية**: هل نشتري، نبيع، ننتظر؟ مع تحديد:
   - سعر الدخول المثالي
   - أهداف الربح (TP1, TP2, TP3)
   - وقف الخسارة (SL)
9. **نسبة المخاطرة/العائد**: احسب نسبة المخاطرة إلى العائد
10. **الخلاصة**: ملخص التحليل في 3 أسطر

اكتب التحليل باللغة العربية الفصحى بشكل احترافي ومنظم.`;

        const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [
                        { text: prompt },
                        {
                            inline_data: {
                                mime_type: imageFile.type,
                                data: base64Image
                            }
                        }
                    ]
                }]
            })
        });

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error.message);
        }

        const analysis = data.candidates[0].content.parts[0].text;
        return { success: true, analysis };

    } catch (error) {
        console.error('Analysis Error:', error);
        return { 
            success: false, 
            error: 'حدث خطأ في التحليل. يرجى المحاولة مرة أخرى.',
            details: error.message 
        };
    }
}

// Analyze Multiple Timeframes
export async function analyzeMultipleTimeframes(images) {
    const results = {};
    const timeframes = ['15m', '1H', '4H', '1D', '1W'];

    for (let i = 0; i < images.length && i < timeframes.length; i++) {
        const result = await analyzeChart(images[i], timeframes[i]);
        results[timeframes[i]] = result;
    }

    return results;
}

// Generate Trading Signal
export function generateSignal(analysis) {
    const lowerAnalysis = analysis.toLowerCase();

    if (lowerAnalysis.includes('شراء') || lowerAnalysis.includes('buy') || lowerAnalysis.includes('صاعد')) {
        return { signal: 'BUY', color: 'success', icon: '🟢' };
    } else if (lowerAnalysis.includes('بيع') || lowerAnalysis.includes('sell') || lowerAnalysis.includes('هابط')) {
        return { signal: 'SELL', color: 'danger', icon: '🔴' };
    } else {
        return { signal: 'WAIT', color: 'warning', icon: '🟡' };
    }
}

// Extract Key Levels
export function extractLevels(analysis) {
    const levels = {
        support: [],
        resistance: [],
        entry: null,
        targets: [],
        stopLoss: null
    };

    // Extract support levels
    const supportMatch = analysis.match(/دعم[:\s]+([\d.]+)/g);
    if (supportMatch) {
        levels.support = supportMatch.map(m => parseFloat(m.match(/[\d.]+/)[0]));
    }

    // Extract resistance levels
    const resistanceMatch = analysis.match(/مقاومة[:\s]+([\d.]+)/g);
    if (resistanceMatch) {
        levels.resistance = resistanceMatch.map(m => parseFloat(m.match(/[\d.]+/)[0]));
    }

    // Extract entry price
    const entryMatch = analysis.match(/دخول[:\s]+([\d.]+)/);
    if (entryMatch) levels.entry = parseFloat(entryMatch[1]);

    // Extract targets
    const targetMatches = analysis.match(/هدف[:\s]+([\d.]+)/g);
    if (targetMatches) {
        levels.targets = targetMatches.map(m => parseFloat(m.match(/[\d.]+/)[0]));
    }

    // Extract stop loss
    const slMatch = analysis.match(/وقف الخسارة[:\s]+([\d.]+)/);
    if (slMatch) levels.stopLoss = parseFloat(slMatch[1]);

    return levels;
}

console.log('✅ Gemini AI Module Loaded');
