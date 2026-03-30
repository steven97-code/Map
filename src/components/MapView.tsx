import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useStore, Camera } from "../store";
import { Video, AlertTriangle, ExternalLink } from "lucide-react";

// Fix for default marker icons in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const workingIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const offlineIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function MapController({ center }: { center: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 15, { animate: true });
    }
  }, [center, map]);
  return null;
}

export default function MapView({ filterStatus, filterArea, searchQuery, selectedCamera }: { filterStatus: string, filterArea: string, searchQuery: string, selectedCamera: Camera | null }) {
  const { cameras, fetchCameras } = useStore();
  const [mapCenter, setMapCenter] = useState<[number, number]>([36.7525, 3.04197]); // Algiers

  useEffect(() => {
    fetchCameras();
  }, [fetchCameras]);

  useEffect(() => {
    if (selectedCamera) {
      setMapCenter([selectedCamera.latitude, selectedCamera.longitude]);
    }
  }, [selectedCamera]);

  const filteredCameras = cameras.filter((cam) => {
    if (filterStatus !== "all" && cam.status !== filterStatus) return false;
    if (filterArea !== "all" && cam.area !== filterArea) return false;
    if (searchQuery && !cam.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="h-full w-full relative z-0">
      <MapContainer center={mapCenter} zoom={13} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <MapController center={selectedCamera ? [selectedCamera.latitude, selectedCamera.longitude] : null} />
        
        <MarkerClusterGroup chunkedLoading>
          {filteredCameras.map((camera) => (
            <Marker
              key={camera.id}
              position={[camera.latitude, camera.longitude]}
              icon={camera.status === "working" ? workingIcon : offlineIcon}
            >
              <Popup className="custom-popup">
                <div className="p-1 min-w-[200px]">
                  <h3 className="font-bold text-lg text-center mb-2">{camera.name}</h3>
                  <div className="flex items-center justify-center space-x-2 mb-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${camera.status === "working" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {camera.status === "working" ? "Working" : "Out of Service"}
                    </span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">{camera.area}</span>
                  </div>
                  
                  {camera.status === "offline" && camera.offline_reason && (
                    <div className="bg-red-50 border border-red-200 rounded-md p-2 mb-3 flex items-start space-x-2">
                      <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-red-700">{camera.offline_reason}</p>
                    </div>
                  )}

                  {camera.stream_url && (
                    <a
                      href={camera.stream_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md transition-colors text-sm font-medium"
                    >
                      <Video className="w-4 h-4" />
                      <span>Open Camera</span>
                      <ExternalLink className="w-3 h-3 ml-1" />
                    </a>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>
    </div>
  );
}
