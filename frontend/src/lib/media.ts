export function createSilenceTrack(): MediaStreamTrack {
  const audioContext = new AudioContext();
  const oscillator = audioContext.createOscillator();
  const destination = audioContext.createMediaStreamDestination();

  oscillator.connect(destination);
  oscillator.start();

  const track = destination.stream.getAudioTracks()[0];
  if (!track) {
    void audioContext.close();
    throw new Error("Unable to create a silent audio track.");
  }

  track.enabled = false;
  return track;
}

export function createBlackVideoTrack(
  width = 640,
  height = 480,
): MediaStreamTrack {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Unable to create a black video track.");
  }

  context.fillStyle = "#000";
  context.fillRect(0, 0, width, height);

  const track = canvas.captureStream().getVideoTracks()[0];
  if (!track) {
    throw new Error("Unable to create a black video track.");
  }

  track.enabled = false;
  return track;
}

export function createBlackSilenceStream(): MediaStream {
  return new MediaStream([
    createBlackVideoTrack(),
    createSilenceTrack(),
  ]);
}

export function canScreenShare(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.mediaDevices?.getDisplayMedia === "function"
  );
}

export const ICE_CONFIG: RTCConfiguration = {
  iceServers: [
    {
      urls:
        process.env.NEXT_PUBLIC_STUN_URL ||
        "stun:stun.l.google.com:19302",
    },
  ],
};
