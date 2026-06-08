import {
    auth, db, createUserWithEmailAndPassword,
    signInWithEmailAndPassword, signOut,
    sendPasswordResetEmail, updateProfile,
    onAuthStateChanged, doc, setDoc, getDoc, serverTimestamp
} from './firebase-config.js';

function showToast(message, type = 'success') {
    const container = document.querySelector('.toast-container') || createToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(-20px)'; setTimeout(() => toast.remove(), 300); }, 3000);
}
function createToastContainer() {
    const container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}

export async function registerUser(email, password, name) {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await updateProfile(user, { displayName: name });
        await setDoc(doc(db, 'users', user.uid), {
            name: name, email: email, createdAt: serverTimestamp(),
            subscription: 'free', analysisCount: 0, lastLogin: serverTimestamp()
        });
        showToast('✅ تم إنشاء الحساب بنجاح!');
        return { success: true, user };
    } catch (error) {
        let message = 'حدث خطأ أثناء التسجيل';
        switch(error.code) {
            case 'auth/email-already-in-use': message = '❌ هذا البريد مسجل مسبقاً'; break;
            case 'auth/invalid-email': message = '❌ البريد الإلكتروني غير صالح'; break;
            case 'auth/weak-password': message = '❌ كلمة المرور ضعيفة (6 أحرف على الأقل)'; break;
            case 'auth/network-request-failed': message = '❌ مشكلة في الاتصال. تحقق من الإنترنت.'; break;
            case 'auth/operation-not-allowed': message = '❌ تسجيل الدخول بالبريد غير مفعّل في Firebase.'; break;
        }
        showToast(message, 'error');
        return { success: false, error: message };
    }
}

export async function loginUser(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await setDoc(doc(db, 'users', user.uid), { lastLogin: serverTimestamp() }, { merge: true });
        showToast('✅ تم تسجيل الدخول بنجاح!');
        return { success: true, user };
    } catch (error) {
        let message = 'حدث خطأ أثناء تسجيل الدخول';
        switch(error.code) {
            case 'auth/user-not-found': message = '❌ البريد الإلكتروني غير مسجل'; break;
            case 'auth/wrong-password': message = '❌ كلمة المرور غير صحيحة'; break;
            case 'auth/invalid-credential': message = '❌ البريد أو كلمة المرور غير صحيحة'; break;
            case 'auth/network-request-failed': message = '❌ مشكلة في الاتصال. تحقق من الإنترنت.'; break;
            case 'auth/too-many-requests': message = '❌ محاولات كثيرة. حاول لاحقاً.'; break;
        }
        showToast(message, 'error');
        return { success: false, error: message };
    }
}

export async function logoutUser() {
    try { await signOut(auth); showToast('✅ تم تسجيل الخروج'); window.location.href = 'index.html'; }
    catch (error) { showToast('❌ حدث خطأ', 'error'); }
}

export async function resetPassword(email) {
    try { await sendPasswordResetEmail(auth, email); showToast('✅ تم إرسال رابط إعادة التعيين'); return { success: true }; }
    catch (error) {
        let message = '❌ حدث خطأ';
        if (error.code === 'auth/user-not-found') message = '❌ هذا البريد غير مسجل';
        else if (error.code === 'auth/network-request-failed') message = '❌ مشكلة في الاتصال';
        showToast(message, 'error'); return { success: false, error: message };
    }
}

export function checkAuth(callback) { onAuthStateChanged(auth, (user) => { callback(user); }); }
export async function getUserData(uid) {
    try { const docSnap = await getDoc(doc(db, 'users', uid)); return docSnap.exists() ? docSnap.data() : null; }
    catch (error) { console.error('Error:', error); return null; }
}
export async function updateSubscription(uid, plan) {
    try { await setDoc(doc(db, 'users', uid), { subscription: plan, subscriptionDate: serverTimestamp() }, { merge: true });
        showToast(`✅ تم ترقية اشتراكك`); return { success: true }; }
    catch (error) { showToast('❌ حدث خطأ', 'error'); return { success: false }; }
}
export { auth };
console.log('✅ Auth Module Loaded');