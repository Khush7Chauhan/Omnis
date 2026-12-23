import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import type {
    ClientToServerEvents,
    ServerToClientEvents
} from "../types/socket.js";

interface ChatMessage {
    data: unknown;
    sender: string;
    "socket-id-sender": string;
}

export const connectToSocket = (
    server: HttpServer,
    allowedOrigins: string[]
): Server<ClientToServerEvents, ServerToClientEvents> => {
    const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
        cors: {
            origin: allowedOrigins,
            methods: ["GET", "POST"],
            allowedHeaders: ["*"],
            credentials: true
        }
    });

    const connections = new Map<string, string[]>();
    const messages = new Map<string, ChatMessage[]>();
    const timeOnline = new Map<string, Date>();

    io.on("connection", (socket) => {
        console.log("SOMETHING CONNECTED");

        socket.on("join-call", (path) => {
            const roomConnections = connections.get(path) ?? [];
            roomConnections.push(socket.id);
            connections.set(path, roomConnections);
            timeOnline.set(socket.id, new Date());

            roomConnections.forEach((connectionId) => {
                io.to(connectionId).emit("user-joined", socket.id, roomConnections);
            });

            messages.get(path)?.forEach((message) => {
                io.to(socket.id).emit(
                    "chat-message",
                    message.data,
                    message.sender,
                    message["socket-id-sender"]
                );
            });
        });

        socket.on("signal", (toId, message) => {
            io.to(toId).emit("signal", socket.id, message);
        });

        socket.on("chat-message", (data, sender) => {
            let matchingRoom = "";

            for (const [roomKey, roomValue] of connections) {
                if (roomValue.includes(socket.id)) {
                    matchingRoom = roomKey;
                    break;
                }
            }

            if (matchingRoom) {
                const roomMessages = messages.get(matchingRoom) ?? [];
                roomMessages.push({
                    sender,
                    data,
                    "socket-id-sender": socket.id
                });
                messages.set(matchingRoom, roomMessages);
                console.log("message", matchingRoom, ":", sender, data);

                connections.get(matchingRoom)?.forEach((connectionId) => {
                    io.to(connectionId).emit("chat-message", data, sender, socket.id);
                });
            }
        });

        socket.on("disconnect", () => {
            timeOnline.delete(socket.id);

            for (const [roomKey, roomConnections] of connections) {
                const index = roomConnections.indexOf(socket.id);
                if (index !== -1) {
                    roomConnections.forEach((connectionId) => {
                        io.to(connectionId).emit("user-left", socket.id);
                    });

                    roomConnections.splice(index, 1);
                    if (roomConnections.length === 0) {
                        connections.delete(roomKey);
                        messages.delete(roomKey);
                    }
                }
            }
        });
    });

    return io;
};

