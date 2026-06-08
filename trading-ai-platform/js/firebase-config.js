// ============================================
// Firebase Configuration
// منصة تعلم التداول والتحليل الاحترافي
// ============================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail,
    updateProfile,
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import {
    getFirestore,
    collection,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import {
    getStorage,
    ref,
    uploadBytes,
    getDownloadURL
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

// Firebase Config
const firebaseConfig = {
    apiKey: "AIzaSyBiaZvGtAYgY9rmlvtSCi8DfpXzhcHaC8E",
    authDomain: "trading-ai-platform.firebaseapp.com",
    projectId: "trading-ai-platform",
    storageBucket: "trading-ai-platform.firebasestorage.app",
    messagingSenderId: "225151305431",
    appId: "1:225151305431:web:513d20363908b6f7d51292"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { 
    auth, 
    db, 
    storage,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail,
    updateProfile,
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup,
    collection,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    serverTimestamp,
    ref,
    uploadBytes,
    getDownloadURL
};

console.log('✅ Firebase Initialized');
