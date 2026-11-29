export default function RoleBadge({ role }) {
  return (
    <span className="badge">{role === "tracker" ? "Tracker" : "Viewer"}</span>
  );
}
