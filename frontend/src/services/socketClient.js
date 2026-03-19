import io from "socket.io-client";
import server from "../environment";

export function createSocketConnection() {
  return io.connect(server, {
    secure: false,
    transports: ["websocket", "polling"],
  });
}
