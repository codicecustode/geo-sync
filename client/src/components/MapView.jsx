import { MAP_PROVIDER } from "../maps/providerConfig";
import { getMapProvider } from "../maps/providers";

const ProviderMapView = getMapProvider(MAP_PROVIDER);

export default function MapView({ onReady, hud, role }) {
  return <ProviderMapView onReady={onReady} hud={hud} role={role} />;
}
