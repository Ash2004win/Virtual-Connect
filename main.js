const APP_ID = "ceaaa8cba84a461d853a9eb04a5c2880"; 
const TOKEN = "007eJxTYFDqv/lfTnemvvRuVoutCsH9RaKqqyZZn+ZgvJqlNEc0IkaBITk1MTHRIjkp0cIk0cTMMMXC1DjRMjXJwCTRNNnIwsLgU+SMjIZARoZHGfKsjAwQCOKzMBTl5+cyMAAAZYYcyw==";
const CHANNEL = localStorage.getItem("room");

document.getElementById("room-title").innerText = "Room: " + CHANNEL;

const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
let localTracks = [];
let remoteUsers = {};



let joinAndDisplayLocalStream = async () => {
  client.on("user-published", handleUserJoined);
  client.on("user-left", handleUserLeft);

  let UID = await client.join(APP_ID, CHANNEL, TOKEN, null);

  // FIX: Ensure video + audio are created
  localTracks = await AgoraRTC.createMicrophoneAndCameraTracks({}, { encoderConfig: "720p" });

  let player = `
    <div class="video-container" id="user-container-${UID}">
      <div class="video-player" id="user-${UID}"></div>
    </div>`;
  document.getElementById("video-streams").insertAdjacentHTML("beforeend", player);

  // FIX: Play camera (video track) locally
  localTracks[1].play(`user-${UID}`);

  await client.publish(localTracks);
};

let handleUserJoined = async (user, mediaType) => {
  remoteUsers[user.uid] = user;
  await client.subscribe(user, mediaType);

  if (mediaType === "video") {
    let player = document.getElementById(`user-container-${user.uid}`);
    if (player) player.remove();

    player = `
      <div class="video-container" id="user-container-${user.uid}">
        <div class="video-player" id="user-${user.uid}"></div>
      </div>`;
    document.getElementById("video-streams").insertAdjacentHTML("beforeend", player);
    user.videoTrack.play(`user-${user.uid}`);
  }

  if (mediaType === "audio") {
    user.audioTrack.play();
  }
};

let handleUserLeft = (user) => {
  delete remoteUsers[user.uid];
  let container = document.getElementById(`user-container-${user.uid}`);
  if (container) container.remove();
};

let leaveAndRemoveLocalStream = async () => {
  for (let track of localTracks) {
    track.stop();
    track.close();
  }
  await client.leave();
  window.location.href = "dashboard.html";
};

let toggleMic = async (e) => {
  let micTrack = localTracks[0];
  if (micTrack.muted) {
    await micTrack.setMuted(false);
    e.target.innerText = "Mic On";
  } else {
    await micTrack.setMuted(true);
    e.target.innerText = "Mic Off";
  }
};

let toggleCamera = async (e) => {
  let camTrack = localTracks[1];
  if (camTrack.muted) {
    await camTrack.setMuted(false);
    e.target.innerText = "Camera On";
  } else {
    await camTrack.setMuted(true);
    e.target.innerText = "Camera Off";
  }
};

document.getElementById("leave-btn").addEventListener("click", leaveAndRemoveLocalStream);
document.getElementById("mic-btn").addEventListener("click", toggleMic);
document.getElementById("camera-btn").addEventListener("click", toggleCamera);

joinAndDisplayLocalStream();
