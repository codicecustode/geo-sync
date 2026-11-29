import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { SocketContext } from "./socket";

export function SocketProvider({ children }) {
  const [socket] = useState(() =>
    io(import.meta.env.VITE_SOCKET_URL, { autoConnect: false }),
  );
  useEffect(() => {
    socket.connect();
    return () => socket.disconnect();
  }, [socket]);
  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
}
