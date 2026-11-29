import { useState } from "react";

export default function SessionJoin({ onJoin, errorMessage, joining }) {
  const [roomId, setRoomId] = useState("");
  const [role, setRole] = useState("tracker");

  function submit(event) {
    event.preventDefault();
    if (!joining && roomId.trim()) onJoin(roomId, role);
  }

  return (
    <main className="join-container">
      <form className="join-card" onSubmit={submit}>
        <h1>Geo Sync</h1>
        <p>Share a map view in real time. Use the same session ID on each device.</p>
        <label htmlFor="room">Session ID</label>
        <input id="room" placeholder="e.g. field-survey" maxLength={128} required
          value={roomId} onChange={(event) => setRoomId(event.target.value)} />
        <label htmlFor="role">Your role</label>
        <select id="role" value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="tracker">Tracker — share my map</option>
          <option value="tracked">Viewer — follow a tracker</option>
        </select>
        <button disabled={joining || !roomId.trim()}>{joining ? "Joining…" : "Join session"}</button>
        {errorMessage && <p role="status">{errorMessage}</p>}
        <small>Made by Aman Kumar Singh</small>
      </form>
    </main>
  );
}
