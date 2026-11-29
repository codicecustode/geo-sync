export default function HUD({ lat, lng, zoom, status }) {
  return (
    <aside className="hud" aria-label="Map position">
      <dl>
        {[
          ["Latitude", lat?.toFixed(5)],
          ["Longitude", lng?.toFixed(5)],
          ["Zoom", zoom],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p role="status" data-connected={status === "Connected"}>
        {status}
      </p>
    </aside>
  );
}
