
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyB3EkaXZ71H9pyH7DE7FysLFBVe-VuI8C4",
  authDomain: "the-garage-web.firebaseapp.com",
  projectId: "the-garage-web",
  storageBucket: "the-garage-web.firebasestorage.app",
  messagingSenderId: "398258537253",
  appId: "1:398258537253:web:8be23e0f10ca4f8091d0cc",
  measurementId: "G-XBLKMTGBME"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };
