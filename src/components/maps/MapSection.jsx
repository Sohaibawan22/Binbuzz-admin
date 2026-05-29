import React, { useState, useCallback, useMemo } from 'react';
import { 
  Navigation as LocationIcon, 
  MapPin,
  Search as SearchIcon,
  Filter as FilterIcon,
  Loader2,
  Trash2,
  Truck
} from 'lucide-react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: 'calc(100vh - 160px)',
  borderRadius: '24px',
};

const defaultCenter = {
  lat: 33.6844, // Islamabad/Mianwali general area
  lng: 73.0479
};

const libraries = ['geometry'];

const MapSection = ({ bins = [], drivers = [] }) => {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries: libraries
  });
  console.log('Google Maps API Key:', import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? 'Loaded (starts with ' + import.meta.env.VITE_GOOGLE_MAPS_API_KEY.substring(0, 10) + ')' : 'Missing');

  const [selectedMarker, setSelectedMarker] = useState(null);
  const [map, setMap] = useState(null);

  const markers = useMemo(() => {
    const binMarkers = bins
      .filter(b => b.latitude || b.raw?.latitude)
      .map(b => ({
        id: b.id,
        type: 'bin',
        position: { 
          lat: parseFloat(b.latitude || b.raw?.latitude), 
          lng: parseFloat(b.longitude || b.raw?.longitude) 
        },
        title: `Bin #${b.id}`,
        data: b,
        icon: b.fillLevel >= 75 ? 'https://maps.google.com/mapfiles/ms/icons/red-dot.png' : 'https://maps.google.com/mapfiles/ms/icons/green-dot.png'
      }))
      .filter(m => !isNaN(m.position.lat) && !isNaN(m.position.lng));

    const driverMarkers = drivers
      .filter(d => d.latitude || d.raw?.latitude)
      .map(d => ({
        id: d.id,
        type: 'driver',
        position: { 
          lat: parseFloat(d.latitude || d.raw?.latitude), 
          lng: parseFloat(d.longitude || d.raw?.longitude) 
        },
        title: d.name,
        data: d,
        icon: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png'
      }))
      .filter(m => !isNaN(m.position.lat) && !isNaN(m.position.lng));

    return [...binMarkers, ...driverMarkers];
  }, [bins, drivers]);

  const onLoad = useCallback(function callback(map) {
    if (markers.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      markers.forEach(m => bounds.extend(m.position));
      map.fitBounds(bounds);
    }
    setMap(map);
  }, [markers]);

  const onUnmount = useCallback(function callback(map) {
    setMap(null);
  }, []);

  if (!isLoaded) return (
    <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-3xl shadow-md">
      <Loader2 className="animate-spin text-blue-600 mb-4" size={48} strokeWidth={3} />
      <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Loading sector map...</p>
    </div>
  );

  return (
    <div className="relative">
      <div className="bg-white p-4 rounded-3xl shadow-xl mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
            <LocationIcon size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800 leading-tight">Live Operations Map</h2>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Real-time status tracking</p>
          </div>
        </div>
        <div className="flex gap-4">
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-[10px] font-bold text-gray-500 uppercase">Critical Bins</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-[10px] font-bold text-gray-500 uppercase">Healthy Bins</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-[10px] font-bold text-gray-500 uppercase">Active Drivers</span>
            </div>
        </div>
      </div>

      <GoogleMap
        mapContainerStyle={containerStyle}
        center={defaultCenter}
        zoom={13}
        onLoad={onLoad}
        onUnmount={onUnmount}
        options={{
          styles: [
            {
              "featureType": "poi",
              "elementType": "labels",
              "stylers": [{ "visibility": "off" }]
            }
          ]
        }}
      >
        {markers.map((marker) => (
          <Marker
            key={`${marker.type}-${marker.id}`}
            position={marker.position}
            icon={{
              url: marker.icon,
              scaledSize: new window.google.maps.Size(32, 32)
            }}
            onClick={() => setSelectedMarker(marker)}
          />
        ))}

        {selectedMarker && (
          <InfoWindow
            position={selectedMarker.position}
            onCloseClick={() => setSelectedMarker(null)}
          >
            <div className="p-3 min-w-[200px] bg-white rounded-xl">
              <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-100">
                {selectedMarker.type === 'bin' ? <Trash2 size={16} className="text-red-500" /> : <Truck size={16} className="text-blue-500" />}
                <h3 className="text-sm font-black text-gray-800 uppercase tracking-tight">
                  {selectedMarker.title}
                </h3>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-500 uppercase">
                    {selectedMarker.type === 'bin' ? 'Sector: ' : 'Vehicle: '}
                    <span className="text-gray-800">{selectedMarker.data.sector || selectedMarker.data.vehicle || 'N/A'}</span>
                </p>
                {selectedMarker.type === 'bin' && (
                    <div className="w-full h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden">
                        <div 
                            className="h-full rounded-full" 
                            style={{ 
                                width: `${selectedMarker.data.fillLevel}%`, 
                                backgroundColor: selectedMarker.data.fillLevel >= 75 ? '#ef4444' : '#22c55e' 
                            }}
                        />
                    </div>
                )}
                <p className="text-[10px] font-bold text-gray-400 mt-2 italic">
                    {selectedMarker.type === 'bin' ? `Fill Level: ${selectedMarker.data.fillLevel}%` : `Status: ${selectedMarker.data.status}`}
                </p>
              </div>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
};

export default MapSection;
