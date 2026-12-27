"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import CallEndIcon from "@mui/icons-material/CallEnd";
import ChatIcon from "@mui/icons-material/Chat";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";
import SendIcon from "@mui/icons-material/Send";
import StopScreenShareIcon from "@mui/icons-material/StopScreenShare";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { canScreenShare, createBlackSilenceStream, ICE_CONFIG } from "../lib/media";
import { createMeetingSocket } from "../lib/socket";
import type { ChatMessage, SignalPayload } from "../types/socket";
import styles from "../styles/videoComponent.module.css";

interface VideoMeetClientProps {
  roomCode: string;
}

function VideoTile({
  label,
  muted = false,
  stream,
}: {
  label: string;
  muted?: boolean;
  stream: MediaStream;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <Box>
      <video
        aria-label={label}
        autoPlay
        className={styles.videoTile}
        muted={muted}
        playsInline
        ref={videoRef}
      />
      <Typography color="white" variant="body2">
        {label}
      </Typography>
    </Box>
  );
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}

function isSignalPayload(value: unknown): value is SignalPayload {
  return (
    typeof value === "object" &&
    value !== null &&
    ("sdp" in value || "ice" in value)
  );
}

export default function VideoMeetClient({ roomCode }: VideoMeetClientProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteVideos, setRemoteVideos] = useState<
    Array<{ socketId: string; stream: MediaStream }>
  >([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatText, setChatText] = useState("");
  const [permissionError, setPermissionError] = useState("");
  const [callError, setCallError] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  const localStreamRef = useRef<MediaStream | null>(null);
  const connectionsRef = useRef<Record<string, RTCPeerConnection>>({});
  const socketRef = useRef<ReturnType<typeof createMeetingSocket> | null>(null);
  const remoteStreamsRef = useRef<Record<string, MediaStream>>({});
  const pendingCandidatesRef = useRef<Record<string, RTCIceCandidateInit[]>>(
    {},
  );
  const screenTrackRef = useRef<MediaStreamTrack | null>(null);
  const cameraTrackRef = useRef<MediaStreamTrack | null>(null);
  const isMountedRef = useRef(false);
  const isChatOpenRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    let isActive = true;

    const getPermissions = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: true,
        });
        if (!isActive) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        localStreamRef.current = stream;
        cameraTrackRef.current = stream.getVideoTracks()[0] ?? null;
        setLocalStream(stream);
        setIsVideoEnabled(cameraTrackRef.current?.enabled ?? false);
        setIsAudioEnabled(stream.getAudioTracks()[0]?.enabled ?? false);
      } catch (error: unknown) {
        if (isActive) {
          setPermissionError(
            `Camera or microphone access is unavailable: ${describeError(error)}`,
          );
          setIsVideoEnabled(false);
          setIsAudioEnabled(false);
        }
      }
    };

    void getPermissions();

    return () => {
      isActive = false;
      isMountedRef.current = false;
    };
  }, []);

  const closeMeeting = useCallback(() => {
    const screenTrack = screenTrackRef.current;
    if (screenTrack) {
      screenTrack.onended = null;
      screenTrack.stop();
      screenTrackRef.current = null;
    }

    Object.values(connectionsRef.current).forEach((connection) => {
      connection.getSenders().forEach((sender) => sender.track?.stop());
      connection.getReceivers().forEach((receiver) => receiver.track.stop());
      connection.close();
    });
    connectionsRef.current = {};

    Object.values(remoteStreamsRef.current).forEach((stream) => {
      stream.getTracks().forEach((track) => track.stop());
    });
    remoteStreamsRef.current = {};
    pendingCandidatesRef.current = {};

    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;
    cameraTrackRef.current = null;

    const socket = socketRef.current;
    if (socket) {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    }

    if (isMountedRef.current) {
      setLocalStream(null);
      setRemoteVideos([]);
      setHasJoined(false);
    }
  }, []);

  useEffect(() => closeMeeting, [closeMeeting]);

  const getConnection = useCallback((socketId: string) => {
    const existing = connectionsRef.current[socketId];
    if (existing) return existing;

    const connection = new RTCPeerConnection(ICE_CONFIG);
    const localMedia = localStreamRef.current;
    localMedia?.getTracks().forEach((track) => {
      connection.addTrack(track, localMedia);
    });

    connection.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current?.emit("signal", socketId, {
          ice: event.candidate.toJSON(),
        });
      }
    };
    connection.ontrack = (event) => {
      const stream = event.streams[0];
      if (!stream || !isMountedRef.current) return;
      remoteStreamsRef.current[socketId] = stream;
      setRemoteVideos((videos) => [
        ...videos.filter((video) => video.socketId !== socketId),
        { socketId, stream },
      ]);
    };
    connection.onconnectionstatechange = () => {
      if (
        connection.connectionState === "failed" ||
        connection.connectionState === "closed"
      ) {
        delete connectionsRef.current[socketId];
        delete remoteStreamsRef.current[socketId];
        delete pendingCandidatesRef.current[socketId];
        if (isMountedRef.current) {
          setRemoteVideos((videos) =>
            videos.filter((video) => video.socketId !== socketId),
          );
        }
      }
    };

    connectionsRef.current[socketId] = connection;
    return connection;
  }, []);

  const connectToPeer = useCallback(
    async (socketId: string) => {
      const connection = getConnection(socketId);
      const offer = await connection.createOffer();
      await connection.setLocalDescription(offer);
      socketRef.current?.emit("signal", socketId, {
        sdp: connection.localDescription,
      });
    },
    [getConnection],
  );

  const connectCall = async () => {
    if (isJoining || hasJoined) return;
    setCallError("");
    setIsJoining(true);

    try {
      if (!localStreamRef.current) {
        const fallbackStream = createBlackSilenceStream();
        localStreamRef.current = fallbackStream;
        cameraTrackRef.current = fallbackStream.getVideoTracks()[0] ?? null;
        setLocalStream(fallbackStream);
        setIsVideoEnabled(false);
        setIsAudioEnabled(false);
      }

      const socket = createMeetingSocket();
      socketRef.current = socket;

      socket.on("user-joined", (socketId) => {
        if (socket.id !== socketId) {
          void connectToPeer(socketId).catch((error: unknown) => {
            if (isMountedRef.current) setCallError(describeError(error));
          });
        }
      });
      socket.on("user-left", (socketId) => {
        const connection = connectionsRef.current[socketId];
        if (connection) {
          connection.getReceivers().forEach((receiver) => receiver.track.stop());
          connection.close();
          delete connectionsRef.current[socketId];
        }
        remoteStreamsRef.current[socketId]
          ?.getTracks()
          .forEach((track) => track.stop());
        delete remoteStreamsRef.current[socketId];
        delete pendingCandidatesRef.current[socketId];
        setRemoteVideos((videos) =>
          videos.filter((video) => video.socketId !== socketId),
        );
      });
      socket.on("signal", (socketId, message) => {
        if (!isSignalPayload(message)) return;
        const connection = getConnection(socketId);

        void (async () => {
          if ("sdp" in message) {
            await connection.setRemoteDescription(message.sdp);
            const candidates = pendingCandidatesRef.current[socketId] ?? [];
            delete pendingCandidatesRef.current[socketId];
            for (const candidate of candidates) {
              await connection.addIceCandidate(candidate);
            }

            if (message.sdp.type === "offer") {
              const answer = await connection.createAnswer();
              await connection.setLocalDescription(answer);
              socket.emit("signal", socketId, {
                sdp: connection.localDescription,
              });
            }
          } else if (connection.remoteDescription) {
            await connection.addIceCandidate(message.ice);
          } else {
            pendingCandidatesRef.current[socketId] ??= [];
            pendingCandidatesRef.current[socketId].push(message.ice);
          }
        })().catch((error: unknown) => {
          if (isMountedRef.current) setCallError(describeError(error));
        });
      });
      socket.on("chat-message", (data, sender, socketId) => {
        setChatMessages((messages) => [
          ...messages,
          { data, sender, "socket-id-sender": socketId },
        ]);
        if (!isChatOpenRef.current && socketId !== socket.id) {
          setUnreadCount((count) => count + 1);
        }
      });

      socket.connect();
      socket.emit("join-call", roomCode);
      setHasJoined(true);
    } catch (error: unknown) {
      closeMeeting();
      setCallError(describeError(error));
    } finally {
      setIsJoining(false);
    }
  };

  const endCall = () => {
    closeMeeting();
    router.push(window.localStorage.getItem("token") ? "/home" : "/");
  };

  const toggleVideo = () => {
    const track = isScreenSharing
      ? screenTrackRef.current
      : cameraTrackRef.current;
    if (!track) return;
    track.enabled = !track.enabled;
    setIsVideoEnabled(track.enabled);
  };

  const toggleAudio = () => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setIsAudioEnabled(track.enabled);
  };

  const stopScreenSharing = async () => {
    const screenTrack = screenTrackRef.current;
    const cameraTrack = cameraTrackRef.current;
    if (!screenTrack || !cameraTrack) return;

    screenTrack.onended = null;
    await Promise.all(
      Object.values(connectionsRef.current).map(async (connection) => {
        const sender = connection
          .getSenders()
          .find((candidate) => candidate.track?.kind === "video");
        if (sender) await sender.replaceTrack(cameraTrack);
      }),
    );
    screenTrack.stop();
    screenTrackRef.current = null;
    setLocalStream(localStreamRef.current);
    setIsScreenSharing(false);
    setIsVideoEnabled(cameraTrack.enabled);
  };

  const toggleScreenSharing = async () => {
    if (!canScreenShare()) {
      setCallError("Screen sharing is not available in this browser.");
      return;
    }

    if (isScreenSharing) {
      try {
        await stopScreenSharing();
      } catch (error: unknown) {
        setCallError(describeError(error));
      }
      return;
    }

    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
      if (!isMountedRef.current) {
        displayStream.getTracks().forEach((track) => track.stop());
        return;
      }
      const screenTrack = displayStream.getVideoTracks()[0];
      if (!screenTrack) {
        displayStream.getTracks().forEach((track) => track.stop());
        throw new Error("The screen share did not provide a video track.");
      }

      const cameraTrack = cameraTrackRef.current;
      await Promise.all(
        Object.values(connectionsRef.current).map(async (connection) => {
          const sender = connection
            .getSenders()
            .find((candidate) => candidate.track?.kind === "video");
          if (sender) await sender.replaceTrack(screenTrack);
        }),
      );

      screenTrackRef.current = screenTrack;
      screenTrack.onended = () => {
        void stopScreenSharing().catch((error: unknown) => {
          if (isMountedRef.current) setCallError(describeError(error));
        });
      };
      if (cameraTrack) {
        setLocalStream(
          new MediaStream([
            screenTrack,
            ...(localStreamRef.current?.getAudioTracks() ?? []),
          ]),
        );
      } else {
        setLocalStream(new MediaStream([screenTrack]));
      }
      setIsScreenSharing(true);
      setIsVideoEnabled(screenTrack.enabled);
    } catch (error: unknown) {
      if (isMountedRef.current) setCallError(describeError(error));
    }
  };

  const sendChatMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = chatText.trim();
    if (!message) return;

    socketRef.current?.emit("chat-message", message, username.trim());
    setChatText("");
  };

  const openChat = () => {
    const open = !isChatOpen;
    isChatOpenRef.current = open;
    setIsChatOpen(open);
    if (open) setUnreadCount(0);
  };

  const formatMessage = (data: unknown): string => {
    if (typeof data === "string") return data;
    const serialized = JSON.stringify(data);
    return serialized ?? String(data);
  };

  return (
    <Box
      className={styles.meetVideoContainer}
      sx={{
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        overflow: "hidden",
        p: 2,
      }}
    >
      {!hasJoined ? (
        <Box
          component="main"
          sx={{
            alignItems: "center",
            color: "white",
            display: "flex",
            flexDirection: "column",
            gap: 2,
            maxWidth: 520,
            textAlign: "center",
            width: "100%",
          }}
        >
          <Typography component="h1" variant="h4">
            Join meeting
          </Typography>
          <Typography variant="body1">Room: {roomCode}</Typography>
          {localStream ? (
            <VideoTile label="Your preview" muted stream={localStream} />
          ) : (
            <Typography color="inherit" variant="body2">
              Camera preview is loading…
            </Typography>
          )}
          <TextField
            fullWidth
            label="Username"
            onChange={(event) => setUsername(event.target.value)}
            required
            value={username}
          />
          {permissionError && (
            <Typography color="warning.light" role="status" variant="body2">
              {permissionError} You can still join with your camera and
              microphone disabled.
            </Typography>
          )}
          {callError && (
            <Typography color="error.light" role="alert" variant="body2">
              {callError}
            </Typography>
          )}
          <Button
            disabled={!username.trim() || isJoining}
            onClick={() => void connectCall()}
            variant="contained"
          >
            {isJoining ? "Connecting…" : "Connect"}
          </Button>
        </Box>
      ) : (
        <>
          <Box
            className={styles.conferenceView}
            sx={{
              alignItems: "center",
              flex: 1,
              flexWrap: "wrap",
              justifyContent: "center",
              overflowY: "auto",
              width: "100%",
            }}
          >
            {localStream && (
              <VideoTile label={`${username} (you)`} muted stream={localStream} />
            )}
            {remoteVideos.map(({ socketId, stream }) => (
              <VideoTile key={socketId} label={socketId} stream={stream} />
            ))}
          </Box>

          {callError && (
            <Typography color="error.light" role="alert" variant="body2">
              {callError}
            </Typography>
          )}

          <Box
            className={styles.buttonContainers}
            sx={{
              alignItems: "center",
              display: "flex",
              gap: 1,
              justifyContent: "center",
              pb: 2,
              position: "relative",
              width: "100%",
            }}
          >
            <IconButton
              aria-label={isVideoEnabled ? "Turn camera off" : "Turn camera on"}
              color="inherit"
              onClick={toggleVideo}
            >
              {isVideoEnabled ? <VideocamIcon /> : <VideocamOffIcon />}
            </IconButton>
            <IconButton
              aria-label={isAudioEnabled ? "Mute microphone" : "Unmute microphone"}
              color="inherit"
              onClick={toggleAudio}
            >
              {isAudioEnabled ? <MicIcon /> : <MicOffIcon />}
            </IconButton>
            <IconButton
              aria-label={isScreenSharing ? "Stop screen sharing" : "Share screen"}
              color="inherit"
              onClick={() => void toggleScreenSharing()}
            >
              {isScreenSharing ? <StopScreenShareIcon /> : <ScreenShareIcon />}
            </IconButton>
            <IconButton aria-label="End call" color="error" onClick={endCall}>
              <CallEndIcon />
            </IconButton>
            <IconButton
              aria-label="Toggle chat"
              color="inherit"
              onClick={openChat}
            >
              <Badge badgeContent={unreadCount} color="error">
                <ChatIcon />
              </Badge>
            </IconButton>
          </Box>

          {isChatOpen && (
            <Box
              aria-label="Meeting chat"
              className={styles.chatRoom}
              component="aside"
              sx={{
                bottom: { xs: 0, sm: 12 },
                display: "flex",
                flexDirection: "column",
                height: { xs: "75vh", sm: "min(90vh, 700px)" },
                maxWidth: "100vw",
                p: 2,
                top: { xs: "auto", sm: 12 },
                width: { xs: "100%", sm: "30vw" },
                zIndex: 2,
              }}
            >
              <Box
                sx={{
                  alignItems: "center",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <Typography component="h2" variant="h6">
                  Chat
                </Typography>
                <Button onClick={openChat}>Close</Button>
              </Box>
              <Box
                aria-live="polite"
                sx={{ flex: 1, overflowY: "auto", py: 1 }}
              >
                {chatMessages.map((message, index) => (
                  <Box key={`${message["socket-id-sender"]}-${index}`} sx={{ mb: 1 }}>
                    <Typography component="span" sx={{ fontWeight: "bold" }}>
                      {message.sender || "Guest"}:{" "}
                    </Typography>
                    <Typography component="span">
                      {formatMessage(message.data)}
                    </Typography>
                  </Box>
                ))}
              </Box>
              <Box
                component="form"
                onSubmit={sendChatMessage}
                sx={{ display: "flex", gap: 1 }}
              >
                <TextField
                  fullWidth
                  label="Message"
                  onChange={(event) => setChatText(event.target.value)}
                  size="small"
                  value={chatText}
                />
                <IconButton
                  aria-label="Send message"
                  disabled={!chatText.trim()}
                  type="submit"
                >
                  <SendIcon />
                </IconButton>
              </Box>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
