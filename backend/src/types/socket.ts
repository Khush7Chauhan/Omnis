export interface ClientToServerEvents {
    "join-call": (path: string) => void;
    "signal": (toId: string, message: unknown) => void;
    "chat-message": (data: unknown, sender: string) => void;
}

export interface ServerToClientEvents {
    "user-joined": (socketId: string, connections: string[]) => void;
    "user-left": (socketId: string) => void;
    "signal": (socketId: string, message: unknown) => void;
    "chat-message": (data: unknown, sender: string, socketId: string) => void;
}
