// ============================================
// EmailJS Module - إرسال البريد
// ============================================

const EMAILJS_CONFIG = {
    publicKey: 'xKJzegPTLA9QOVZam',
    serviceId: 'service_fe1gpf7',
    templateId: 'template_99oug17'
};

// Initialize EmailJS
export function initEmailJS() {
    if (typeof emailjs !== 'undefined') {
        emailjs.init(EMAILJS_CONFIG.publicKey);
        console.log('✅ EmailJS Initialized');
    } else {
        console.warn('⚠️ EmailJS library not loaded');
    }
}

// Send Verification Code
export async function sendVerificationCode(email, name, code) {
    try {
        if (typeof emailjs === 'undefined') {
            throw new Error('EmailJS not loaded');
        }

        const response = await emailjs.send(
            EMAILJS_CONFIG.serviceId,
            EMAILJS_CONFIG.templateId,
            {
                to_name: name,
                to_email: email,
                verification_code: code,
                from_name: 'منصة تعلم التداول والتحليل الاحترافي'
            }
        );

        console.log('✅ Email sent:', response);
        return { success: true, response };

    } catch (error) {
        console.error('❌ Email Error:', error);
        return { success: false, error: error.message };
    }
}

// Generate Random Code
export function generateCode(length = 6) {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Store verification code (in memory - use proper storage in production)
const verificationCodes = {};

export function storeCode(email, code) {
    verificationCodes[email] = {
        code: code,
        timestamp: Date.now(),
        expires: Date.now() + (30 * 60 * 1000) // 30 minutes
    };
}

export function verifyCode(email, code) {
    const stored = verificationCodes[email];
    if (!stored) return { valid: false, message: 'لم يتم إرسال رمز' };
    if (Date.now() > stored.expires) return { valid: false, message: 'انتهت صلاحية الرمز' };
    if (stored.code !== code) return { valid: false, message: 'الرمز غير صحيح' };

    delete verificationCodes[email]; // Remove after verification
    return { valid: true };
}

console.log('✅ EmailJS Module Loaded');
