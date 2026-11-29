const channel = (roomId) => "session:" + roomId;

export default function socketHandler(io) {
  const trackers = new Map();

  io.on("connection", (socket) => {
    socket.on("join_session", (request) => {
      const roomId =
        typeof request?.roomId === "string" ? request.roomId.trim() : "";
      const role = request?.role;
      if (
        !roomId ||
        roomId.length > 128 ||
        !["tracker", "tracked"].includes(role)
      ) {
        return socket.emit("join_error", {
          message: "Choose a role and a session ID of up to 128 characters.",
        });
      }
      if (socket.data.roomId) {
        return socket.emit("join_error", {
          message: "Leave your current session before joining another.",
        });
      }
      if (role === "tracker" && trackers.has(roomId)) {
        return socket.emit("tracker_taken", {
          roomId,
          message: "Tracker already exists in this room",
        });
      }

      socket.join(channel(roomId));
      Object.assign(socket.data, { roomId, role });
      if (role === "tracker") trackers.set(roomId, { position: null });
      const status = trackers.has(roomId) ? "Connected" : "Waiting for tracker";
      socket.emit("join_accepted", {
        roomId,
        role,
        status,
        position: trackers.get(roomId)?.position,
      });
      if (role === "tracker")
        io.to(channel(roomId)).emit("connection_status", status);
    });

    socket.on("request_position", () => {
      if (socket.data.role !== "tracked") return;
      const tracker = trackers.get(socket.data.roomId);
      if (tracker?.position) socket.emit("sync_map", tracker.position);
      else if (!tracker)
        socket.emit("connection_status", "Waiting for tracker");
    });

    socket.on("map_move", (data) => {
      if (socket.data.role !== "tracker" || !data) return;
      const { lat, lng, zoom } = data;
      if (
        ![lat, lng, zoom].every(Number.isFinite) ||
        Math.abs(lat) > 90 ||
        zoom < 0 ||
        zoom > 30
      )
        return;
      const position = { lat, lng, zoom };
      trackers.get(socket.data.roomId).position = position;
      socket.to(channel(socket.data.roomId)).emit("sync_map", position);
    });

    socket.on("disconnect", () => {
      const { roomId, role } = socket.data;
      if (role === "tracker") {
        trackers.delete(roomId);
        io.to(channel(roomId)).emit("tracker_disconnected");
      }
    });
  });
}
