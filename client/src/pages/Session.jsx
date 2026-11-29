import { lazy, Suspense, useEffect, useRef, useState } from "react";
import SessionJoin from "../components/SessionJoin";
import HUD from "../components/HUD";
import RoleBadge from "../components/RoleBadge";
import useMapSync from "../hooks/useMapSync";
import { useSocket } from "../context/socket";

const loadMap = () => import("../components/MapView");
const MapView = lazy(loadMap);

function preloadMap() {
  // A speculative load must never interrupt the join form.
  void loadMap().catch(() => {});
}
const initialView = { lat: 22.5937, lng: 78.9629, zoom: 4 };

export default function Session() {
  const socket = useSocket();
  const requested = useRef(null);
  const [session, setSession] = useState(null);
  const [map, setMap] = useState(null);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const [hud, setHud] = useState({ ...initialView, status: "Connecting" });

  useEffect(() => {
    function rejoin() {
      if (requested.current) socket.emit("join_session", requested.current);
    }
    function accept({ roomId, role, position, status }) {
      setSession({ roomId, role });
      setJoining(false);
      setError("");
      setHud((prev) => ({ ...prev, ...position, status }));
    }
    function reject({ message }) {
      requested.current = null;
      setSession(null);
      setJoining(false);
      setError(message);
    }
    function updateStatus(status) {
      setHud((prev) => ({ ...prev, status }));
    }
    function disconnect() {
      setSession(null);
      setJoining(Boolean(requested.current));
      setError("Connection lost. Reconnectingâ€¦");
    }
    function unavailable() {
      setJoining(false);
      setError(
        "Cannot reach the session server. Check the connection and try again.",
      );
    }
    const trackerLeft = () => updateStatus("Tracker Left");
    const events = {
      connect: rejoin,
      disconnect,
      connect_error: unavailable,
      join_accepted: accept,
      tracker_taken: reject,
      join_error: reject,
      connection_status: updateStatus,
      tracker_disconnected: trackerLeft,
    };
    for (const [event, handler] of Object.entries(events))
      socket.on(event, handler);
    return () => {
      for (const [event, handler] of Object.entries(events))
        socket.off(event, handler);
    };
  }, [socket]);

  function joinSession(roomId, role) {
    requested.current = { roomId: roomId.trim(), role };
    setError("");
    setJoining(true);
    setHud({ ...initialView, status: "Connecting" });
    if (socket.connected) socket.emit("join_session", requested.current);
    else socket.connect();
  }

  useMapSync(map, session?.role, session?.roomId, setHud);
  if (!session)
    return (
      <SessionJoin
        onPrepare={preloadMap}
        onJoin={joinSession}
        errorMessage={error}
        joining={joining}
      />
    );

  return (
    <div className="app-container">
      <header className="live-header">
        <span className="wordmark">Geo Sync</span>
        <span className="room-name" title={session.roomId}>
          Session / {session.roomId}
        </span>
        <RoleBadge role={session.role} />
      </header>
      <main className="map-shell">
        <Suspense
          fallback={
            <p className="loading" role="status">
              Loading mapâ€¦
            </p>
          }
        >
          <MapView onReady={setMap} hud={hud} role={session.role} />
        </Suspense>
        <HUD {...hud} />
      </main>
    </div>
  );
}
