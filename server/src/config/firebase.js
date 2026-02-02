// Import the functions you need from the SDKs you need
const { initializeApp } = require("firebase/app");
const { getDatabase } = require("firebase/database");
const { getAuth } = require("firebase/auth");

const firebaseConfig = {
  apiKey: "AIzaSyB2cqjifeLRw8zYLRmBc_tsijvUF7kx2_Q",
  authDomain: "esp32-relay-iot.firebaseapp.com",
  // 🔴 REQUIRED for Realtime Database
  databaseURL: "https://esp32-relay-iot-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "esp32-relay-iot",
  // 🔧 Corrected format
  storageBucket: "esp32-relay-iot.appspot.com",
  messagingSenderId: "314352825005",
  appId: "1:314352825005:web:01ed21d4b0f1872c1b4c24"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);

module.exports = { app, database, auth };
