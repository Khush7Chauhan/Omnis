export interface ClientToServerEvents {
  "join-call": (path: string) => void;
  signal: (toId: string, message: unknown) => void;
  "chat-message": (data: unknown, sender: string) => void;
}

export interface ServerToClientEvents {
  "user-joined": (socketId: string, connections: string[]) => void;
  "user-left": (socketId: string) => void;
  signal: (socketId: string, message: unknown) => void;
  "chat-message": (data: unknown, sender: string, socketId: string) => void;
}

export type SignalPayload =
  | { sdp: RTCSessionDescriptionInit }
  | { ice: RTCIceCandidateInit };

export interface ChatMessage {
  data: unknown;
  sender: string;
  "socket-id-sender": string;
}

export interface RemoteVideo {
  socketId: string;
  stream: MediaStream;
}
