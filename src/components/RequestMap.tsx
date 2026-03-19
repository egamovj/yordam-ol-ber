import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { FirestoreRequest } from "@/services/requests";
import { useNavigate } from "react-router-dom";

// Standard Leaflet icon fix
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Category Map to Icons/Colors
const categoryConfig: Record<string, { color: string; icon: string }> = {
  "Xizmat": { color: "#3b82f6", icon: "🛠️" }, // Blue
  "Tibbiyot": { color: "#ef4444", icon: "⚕️" }, // Red
  "Oziq-ovqat": { color: "#f59e0b", icon: "🍎" }, // Amber
  "IT / Texnika": { color: "#8b5cf6", icon: "💻" }, // Violet
  "Yuk tashish": { color: "#10b981", icon: "📦" }, // Emerald
  "Boshqa": { color: "#6b7280", icon: "❓" }, // Gray
};

const createCategoryIcon = (category: string) => {
  const config = categoryConfig[category] || categoryConfig["Boshqa"];
  return L.divIcon({
    html: `
      <div style="
        background-color: ${config.color};
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        color: white;
        border: 2px solid white;
        box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
      ">
        ${config.icon}
      </div>
    `,
    className: "",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

interface RequestMapProps {
  requests: (FirestoreRequest & { distanceValue?: number | null })[];
  userCoords: { lat: number; lng: number } | null;
}

export function RequestMap({ requests, userCoords }: RequestMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize map if not already done
    if (!mapRef.current) {
      const center: [number, number] = userCoords 
        ? [userCoords.lat, userCoords.lng] 
        : [41.311081, 69.240562];
      
      mapRef.current = L.map(mapContainerRef.current).setView(center, 13);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapRef.current);
    }

    const map = mapRef.current;

    // Clear existing markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Add user marker
    if (userCoords) {
      const userMarker = L.marker([userCoords.lat, userCoords.lng], { icon: DefaultIcon })
        .addTo(map)
        .bindPopup("Siz shu yerdasiz");
      markersRef.current.push(userMarker);
    }

    // Add request markers
    requests.forEach(r => {
      if (r.lat && r.lng) {
        const marker = L.marker([r.lat, r.lng], { icon: createCategoryIcon(r.category) })
          .addTo(map)
          .bindPopup(`
            <div style="min-width: 120px;">
              <p style="font-weight: bold; font-size: 13px; margin-bottom: 4px;">${r.title}</p>
              <button id="marker-btn-${r.id}" style="width: 100%; padding: 4px; background: #22c55e; color: white; border: none; border-radius: 4px; font-weight: bold; cursor: pointer;">
                Ko'rish
              </button>
            </div>
          `);
        
        marker.on('popupopen', () => {
          const btn = document.getElementById(`marker-btn-${r.id}`);
          if (btn) btn.onclick = () => {
             map.closePopup();
             navigate(`/request/${r.id}`);
          };
        });

        markersRef.current.push(marker);
      }
    });
  }, [requests, userCoords, navigate]);

  // Handle map destruction on unmount
  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Handle center updates when userCoords changes after initial mount
  useEffect(() => {
    if (mapRef.current && userCoords) {
      mapRef.current.setView([userCoords.lat, userCoords.lng], mapRef.current.getZoom());
    }
  }, [userCoords]);


  return (
    <div 
      ref={mapContainerRef} 
      className="h-[calc(100vh-280px)] w-full rounded-2xl overflow-hidden border border-border shadow-inner relative z-0" 
    />
  );
}
