// js/room.js
// Uses global AgoraRTC (loaded in room.html) and global auth (firebase-config.js)

const APP_ID = "ceaaa8cba84a461d853a9eb04a5c2880"; 
const TOKEN = "007eJxTYFDqv/lfTnemvvRuVoutCsH9RaKqqyZZn+ZgvJqlNEc0IkaBITk1MTHRIjkp0cIk0cTMMMXC1DjRMjXJwCTRNNnIwsLgU+SMjIZARoZHGfKsjAwQCOKzMBTl5+cyMAAAZYYcyw==";
const CHANNEL = localStorage.getItem('room') || 'main';

document.getElementById('room-title').innerText = `Room: ${CHANNEL}`;

let client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
let localTracks = [null, null]; // [audioTrack, videoTrack]
let remoteUsers = {};
let micEnabled = true;
let camEnabled = true;

async function checkPermissionsAndPreview() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    // small preview appended to page while we join
    const preview = document.createElement('video');
    preview.autoplay = true;
    preview.muted = true;
    preview.playsInline = true;
    preview.srcObject = stream;
    preview.style.width = '160px';
    preview.style.position = 'fixed';
    preview.style.right = '20px';
    preview.style.bottom = '20px';
    preview.style.border = '2px solid #00bfff';
    preview.style.borderRadius = '8px';
    document.body.appendChild(preview);

    // stop tracks immediately (we just wanted to ensure permission), leave preview for visual feedback
    stream.getTracks().forEach(t => t.stop());
    console.log('Permissions ok');
  } catch (err) {
    console.error('Media permission denied or not available:', err);
    alert('Camera or microphone access denied. Allow access and reload the page.');
    throw err;
  }
}

async function joinAndPublish() {
  try {
    console.log('Joining Agora channel:', CHANNEL);
    client.on('user-published', handleUserPublished);
    client.on('user-left', handleUserLeft);

    const uid = await client.join(APP_ID, CHANNEL, TOKEN, null);
    console.log('Joined with uid', uid);

    const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
    localTracks[0] = audioTrack;
    localTracks[1] = videoTrack;

    addLocalPlayer(uid);
    videoTrack.play(`user-${uid}`);

    await client.publish([audioTrack, videoTrack]);
    console.log('Published local tracks');
  } catch (err) {
    console.error('Failed join/publish:', err);
    alert('Failed to join channel: ' + (err.message || err));
  }
}

function addLocalPlayer(uid) {
  // remove if exists
  const existing = document.getElementById(`user-container-${uid}`);
  if (existing) existing.remove();

  const container = document.createElement('div');
  container.className = 'video-container';
  container.id = `user-container-${uid}`;
  const player = document.createElement('div');
  player.className = 'video-player';
  player.id = `user-${uid}`;
  container.appendChild(player);
  document.getElementById('video-streams').appendChild(container);
}

async function handleUserPublished(user, mediaType) {
  remoteUsers[user.uid] = user;
  await client.subscribe(user, mediaType);
  if (mediaType === 'video') {
    addRemotePlayer(user.uid);
    user.videoTrack.play(`user-${user.uid}`);
  }
  if (mediaType === 'audio') {
    user.audioTrack.play();
  }
}

function addRemotePlayer(uid) {
  const existing = document.getElementById(`user-container-${uid}`);
  if (existing) existing.remove();
  const container = document.createElement('div');
  container.className = 'video-container';
  container.id = `user-container-${uid}`;
  const player = document.createElement('div');
  player.className = 'video-player';
  player.id = `user-${uid}`;
  container.appendChild(player);
  document.getElementById('video-streams').appendChild(container);
}

function handleUserLeft(user) {
  delete remoteUsers[user.uid];
  const el = document.getElementById(`user-container-${user.uid}`);
  if (el) el.remove();
}

async function leave() {
  try {
    for (let t of localTracks) {
      if (t) { t.stop(); t.close(); }
    }
    await client.leave();
    localTracks = [null, null];
    localStorage.removeItem('room');
    window.location.href = 'dashboard.html';
  } catch (err) {
    console.error('Error leaving:', err);
  }
}

async function toggleMic(e) {
  if (!localTracks[0]) return alert('No audio track yet');
  if (micEnabled) {
    await localTracks[0].setMuted(true);
    e.classList.add('off');
    e.innerText = 'Mic Off';
  } else {
    await localTracks[0].setMuted(false);
    e.classList.remove('off');
    e.innerText = 'Mic On';
  }
  micEnabled = !micEnabled;
}

async function toggleCamera(e) {
  if (!localTracks[1]) return alert('No video track yet');
  if (camEnabled) {
    await localTracks[1].setMuted(true);
    e.classList.add('off');
    e.innerText = 'Camera Off';
  } else {
    await localTracks[1].setMuted(false);
    e.classList.remove('off');
    e.innerText = 'Camera On';
  }
  camEnabled = !camEnabled;
}



// Attach UI handlers after DOM ready
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('leave-btn').addEventListener('click', () => leave());
  document.getElementById('mic-btn').addEventListener('click', (ev) => toggleMic(ev.target));
  document.getElementById('camera-btn').addEventListener('click', (ev) => toggleCamera(ev.target));
});

// Flow: check permissions, then join
(async () => {
  try {
    await checkPermissionsAndPreview(); // ensures browser prompt appears early
    await joinAndPublish();
  } catch (err) {
    console.error('Init aborted due to permissions or join error');
  }
})();
