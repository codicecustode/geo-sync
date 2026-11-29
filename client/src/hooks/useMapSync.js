import { useEffect } from "react";
import throttle from "lodash/throttle";
import { useSocket } from "../context/socket";

export default function useMapSync(map, role, roomId, setHud) {
  const socket = useSocket();
  useEffect(() => {
    if (!map || !roomId || !socket.connected) return;
    if (role === "tracked") {
      const follow = ({ lat, lng, zoom }) => {
        map.setView(lat, lng, zoom);
        setHud({ lat, lng, zoom, status: "Connected" });
      };
      socket.on("sync_map", follow);
      socket.emit("request_position");
      return () => socket.off("sync_map", follow);
    }

    let last;
    function publish(reliable) {
      if (!socket.connected) return;
      const center = map.getCenter();
      const lat = Number(center.lat.toFixed(7));
      const lng = Number(center.lng.toFixed(7));
      const zoom = Number(map.getZoom().toFixed(4));
      const changed =
        !last || last.lat !== lat || last.lng !== lng || last.zoom !== zoom;
      if (changed) {
        last = { lat, lng, zoom };
        setHud({ ...last, status: "Connected" });
      }
      if (reliable) socket.emit("map_move", last);
      else if (changed) socket.volatile.emit("map_move", last);
    }
    const move = throttle(() => publish(false), 60);
    const settle = () => {
      move.cancel();
      publish(true);
    };
    map.onMove(move);
    map.onMoveEnd(settle);
    publish(true);
    return () => {
      map.offMove(move);
      map.offMoveEnd(settle);
      move.cancel();
    };
  }, [socket, map, role, roomId, setHud]);
}
