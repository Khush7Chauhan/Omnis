import { io, type Socket } from "socket.io-client";
import { SOCKET_URL } from "./env";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "@/types/socket";

export function createMeetingSocket(): Socket<
  ServerToClientEvents,
  ClientToServerEvents
> {
  return io(SOCKET_URL, {
    autoConnect: false,
  }) as Socket<ServerToClientEvents, ClientToServerEvents>;
}
