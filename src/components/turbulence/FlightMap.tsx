import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface FlightMapProps {
  departureCoords: [number, number];
  arrivalCoords: [number, number];
  departureAirport: string;
  arrivalAirport: string;
  turbulenceZones?: Array<{
    lat: number;
    lng: number;
    intensity: number;
    radius: number;
  }>;
  flightPath?: Array<[number, number]>;
}

const TurbulenceMarker = ({ lat, lng, intensity }: { lat: number; lng: number; intensity: number }) => {
  const getColor = (intensity: number) => {
    if (intensity <= 1) return '#22c55e'; // green
    if (intensity <= 2) return '#eab308'; // yellow
    if (intensity <= 3) return '#f97316'; // orange
    if (intensity <= 4) return '#ef4444'; // red
    return '#dc2626'; // dark red
  };

  const getRadius = (intensity: number) => {
    return Math.max(20000, intensity * 15000); // radius in meters
  };

  return (
    <Circle
      center={[lat, lng]}
      radius={getRadius(intensity)}
      pathOptions={{
        color: getColor(intensity),
        fillColor: getColor(intensity),
        fillOpacity: 0.3,
        weight: 2,
      }}
    >
      <Popup>
        <div className="text-center">
          <h3 className="font-semibold">Turbulence Zone</h3>
          <p>Intensity: {intensity}/5</p>
          <p>Location: {lat.toFixed(2)}, {lng.toFixed(2)}</p>
        </div>
      </Popup>
    </Circle>
  );
};

export const FlightMap: React.FC<FlightMapProps> = ({
  departureCoords,
  arrivalCoords,
  departureAirport,
  arrivalAirport,
  turbulenceZones = [],
  flightPath,
}) => {
  const mapRef = useRef<L.Map>(null);

  const center: [number, number] = [
    (departureCoords[0] + arrivalCoords[0]) / 2,
    (departureCoords[1] + arrivalCoords[1]) / 2,
  ];

  // Calculate bounds to fit all points
  const bounds = L.latLngBounds([departureCoords, arrivalCoords]);
  turbulenceZones.forEach(zone => {
    bounds.extend([zone.lat, zone.lng]);
  });

  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [bounds]);

  // Create a smooth flight path if not provided
  const defaultFlightPath = flightPath || [departureCoords, arrivalCoords];

  // Create custom icons
  const airportIcon = new L.Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });

  return (
    <div className="h-96 w-full rounded-lg overflow-hidden border">
      <MapContainer
        center={center}
        zoom={4}
        ref={mapRef}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Flight path */}
        <Polyline
          positions={defaultFlightPath}
          pathOptions={{
            color: '#3b82f6',
            weight: 3,
            opacity: 0.8,
            dashArray: '10, 10',
          }}
        />

        {/* Departure airport */}
        <Marker position={departureCoords} icon={airportIcon}>
          <Popup>
            <div className="text-center">
              <h3 className="font-semibold text-aviation-blue">Departure</h3>
              <p>{departureAirport}</p>
              <p className="text-sm text-gray-600">
                {departureCoords[0].toFixed(4)}, {departureCoords[1].toFixed(4)}
              </p>
            </div>
          </Popup>
        </Marker>

        {/* Arrival airport */}
        <Marker position={arrivalCoords} icon={airportIcon}>
          <Popup>
            <div className="text-center">
              <h3 className="font-semibold text-aviation-blue">Arrival</h3>
              <p>{arrivalAirport}</p>
              <p className="text-sm text-gray-600">
                {arrivalCoords[0].toFixed(4)}, {arrivalCoords[1].toFixed(4)}
              </p>
            </div>
          </Popup>
        </Marker>

        {/* Turbulence zones */}
        {turbulenceZones.map((zone, index) => (
          <TurbulenceMarker
            key={index}
            lat={zone.lat}
            lng={zone.lng}
            intensity={zone.intensity}
          />
        ))}
      </MapContainer>
    </div>
  );
};