// js/firebase-config.js
// Firebase config (use your project keys)
const firebaseConfig = {
  apiKey: "AIzaSyB2E9n2hC0vTOqkMqaeIt3EJUg7q8wS7Kw",
  authDomain: "virtual-connect-b1a61.firebaseapp.com",
  projectId: "virtual-connect-b1a61",
  storageBucket: "virtual-connect-b1a61.appspot.com",
  messagingSenderId: "673350257084",
  appId: "1:673350257084:web:57079ec643fe33463a83b9",
  measurementId: "G-X1Z9T3RLGS"
};

// Initialize firebase using the compat SDK loaded in HTML
if (!firebase.apps?.length) {
  firebase.initializeApp(firebaseConfig);
}
const auth = firebase.auth(); // global 'auth' used by other scripts
