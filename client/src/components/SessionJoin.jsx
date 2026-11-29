import { useState } from "react";
import TerrainPanel from "./TerrainPanel";

export default function SessionJoin({
  onPrepare,
  onJoin,
  errorMessage,
  joining,
}) {
  const [roomId, setRoomId] = useState("");
  const [role, setRole] = useState("tracker");
  function submit(event) {
    event.preventDefault();
    if (!joining && roomId.trim()) onJoin(roomId, role);
  }
  return (
    <main className="join-container">
      <header className="masthead">
        <span className="wordmark">Geo Sync</span>
      </header>
      <div className="entry-layout">
        <form className="join-card" onFocus={onPrepare} onSubmit={submit}>
          <h1>
            Join a map
            <br />
            session.
          </h1>
          <p>
            Enter the same session ID on each device to share a map in real
            time.
          </p>
          <label htmlFor="room">Session ID</label>
          <input
            id="room"
            placeholder="e.g. field-survey"
            maxLength={128}
            required
            value={roomId}
            onChange={(event) => setRoomId(event.target.value)}
          />
          <fieldset>
            <legend>Your role</legend>
            {[
              ["tracker", "Tracker", "Share my map"],
              ["tracked", "Viewer", "Follow a tracker"],
            ].map(([value, name, hint]) => (
              <label className="role-option" key={value}>
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={() => setRole(value)}
                />
                <span>
                  <strong>{name}</strong>
                  <small>{hint}</small>
                </span>
              </label>
            ))}
          </fieldset>
          <button disabled={joining || !roomId.trim()}>
            {joining ? "Joining…" : "Join session"}
            <span aria-hidden="true">↗</span>
          </button>
          {errorMessage && <p role="status">{errorMessage}</p>}
        </form>
        <TerrainPanel />
      </div>
      <footer>Made by Aman Kumar Singh</footer>
    </main>
  );
}
