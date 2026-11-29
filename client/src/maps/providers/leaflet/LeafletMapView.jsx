import { useEffect } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

function markerIcon(role) {
  return L.divIcon({
    className: "position-marker " + role,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}
const icons = {
  tracker: markerIcon("tracker"),
  tracked: markerIcon("tracked"),
};

function MapReady({ onReady, locked }) {
  const map = useMap();
  useEffect(() => {
    for (const handler of [
      map.dragging,
      map.touchZoom,
      map.scrollWheelZoom,
      map.doubleClickZoom,
      map.boxZoom,
      map.keyboard,
    ]) {
      if (locked) handler.disable();
      else handler.enable();
    }
  }, [map, locked]);
  useEffect(() => {
    onReady({
      getCenter: () => map.getCenter(),
      getZoom: () => map.getZoom(),
      setView: (lat, lng, zoom) =>
        map.setView([lat, lng], zoom, { animate: false }),
      onMove: (handler) => map.on("move", handler),
      offMove: (handler) => map.off("move", handler),
      onMoveEnd: (handler) => map.on("moveend", handler),
      offMoveEnd: (handler) => map.off("moveend", handler),
    });
    return () => onReady(null);
  }, [map, onReady]);
  return null;
}

export default function LeafletMapView({ onReady, hud, role }) {
  const position = [hud.lat, hud.lng];
  return (
    <MapContainer center={position} zoom={hud.zoom} worldCopyJump maxZoom={19}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <MapReady
        onReady={onReady}
        locked={role === "tracked" && hud.status === "Tracker Left"}
      />
      <Marker position={position} icon={icons[role]}>
        <Popup>
          {role === "tracker" ? "Your map center" : "Trackerâ€™s map center"}
        </Popup>
      </Marker>
    </MapContainer>
  );
}
