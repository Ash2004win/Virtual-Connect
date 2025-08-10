// js/dashboard.js
// Handles create/join/logout from Dashboard

document.getElementById('create-btn').addEventListener('click', () => {
  const room = document.getElementById('room-input').value.trim() || Math.random().toString(36).substr(2,6);
  localStorage.setItem('room', room);
  window.location.href = 'room.html';
});

document.getElementById('join-btn').addEventListener('click', () => {
  const room = document.getElementById('room-input').value.trim();
  if (!room) return alert('Enter room name or create one');
  localStorage.setItem('room', room);
  window.location.href = 'room.html';
});

document.getElementById('logout-btn').addEventListener('click', () => {
  auth.signOut().then(() => {
    localStorage.removeItem('room');
    window.location.href = 'index.html';
  });
});
