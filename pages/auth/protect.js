

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
     apiKey: "AIzaSyC8-PpoQaeRw9MeHcJcnYGkh7AkQk8jEeg",
    authDomain: "uxi-portfolio.firebaseapp.com",
    projectId: "uxi-portfolio",
    storageBucket: "uxi-portfolio.firebasestorage.app",
    messagingSenderId: "824788318524",
    appId: "1:824788318524:web:f230f1c0cc073c1095c639",
    measurementId: "G-VPN4HTEK3Z"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

onAuthStateChanged(auth, (user) => {
  if (!user) {
    const currentPage = window.location.pathname;
    window.location.replace(`/pages/login.html?redirect=${currentPage}`);
  }
});


