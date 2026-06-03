import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAgcHA9VKVLJY8goN9BntN5ingDvy7aK0M",
  authDomain: "cat-jump-scores.firebaseapp.com",
  databaseURL: "https://cat-jump-scores-default-rtdb.europe-west1.firebasedatabase.app/",
  projectId: "cat-jump-scores",
  storageBucket: "cat-jump-scores.firebasestorage.app",
  messagingSenderId: "358564813992",
  appId: "1:358564813992:web:a498fb63239559b36c369d"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);