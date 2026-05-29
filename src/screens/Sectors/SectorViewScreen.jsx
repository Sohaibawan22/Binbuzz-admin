import React, { useMemo, useState, useCallback } from 'react'
import Dustbins from '../../components/cards/DustBins'
import { useParams, Link } from 'react-router-dom'
import { GoogleMap, useJsApiLoader, Polygon, Marker } from '@react-google-maps/api'

const mapContainerStyle = {
  width: '100%',
  height: '400px',
  borderRadius: '16px',
}

const defaultCenter = {
  lat: 32.5839,
  lng: 71.5255,
}

const libraries = ['geometry'];

export default function SectorView({ sectors, drivers, sweepers, managers, bins, onUpdateSector, onDeleteSector }) {
  const { name } = useParams()
  const sector = sectors.find((s) => s.name === name) || { name, sweeperIds: [], boundary: null }
  const [openEdit, setOpenEdit] = useState(false)
  const [newName, setNewName] = useState(sector.name)
  const [driverId, setDriverId] = useState(sector.driverId || '')
  const [managerId, setManagerId] = useState(sector.managerId || '')
  const [selectedSweeperIds, setSelectedSweeperIds] = useState(sector.sweeperIds || [])
  
  // State for boundary coordinates in edit form
  const initialBoundary = sector.boundary?.coordinates?.[0]?.slice(0, 4).map(coord => ({
    lat: coord[1],
    lng: coord[0]
  })) || [
    { lat: '', lng: '' },
    { lat: '', lng: '' },
    { lat: '', lng: '' },
    { lat: '', lng: '' },
  ]
  const [boundaryCoords, setBoundaryCoords] = useState(initialBoundary)

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries: libraries
  })

  const polygonPath = useMemo(() => {
    if (sector.boundary && sector.boundary.coordinates && sector.boundary.coordinates[0]) {
      return sector.boundary.coordinates[0]
        .map(coord => ({
          lat: parseFloat(coord[1]),
          lng: parseFloat(coord[0])
        }))
        .filter(c => !isNaN(c.lat) && !isNaN(c.lng));
    }
    return []
  }, [sector.boundary])

  const sectorBins = useMemo(() => {
    // If boundary exists, use mathematical geofencing as the primary filter
    if (polygonPath.length >= 3 && window.google) {
      const polygon = new window.google.maps.Polygon({ paths: polygonPath })
      return (bins || []).filter(bin => {
        if (!bin.latitude || !bin.longitude) return false;
        const point = new window.google.maps.LatLng(bin.latitude, bin.longitude)
        return window.google.maps.geometry.poly.containsLocation(point, polygon)
      })
    }
    
    // Fallback: use legacy text-based sector matching
    return (bins || []).filter((b) => b.sector === sector.name)
  }, [bins, sector.name, polygonPath])

  const driver = drivers.find((d) => d.id === sector.driverId)
  const sectorSweepers = (sector.sweeperIds || [])
    .map((id) => sweepers.find((s) => s.id === id))
    .filter(Boolean)
  const manager =
    managers.find((m) => m.id === sector.managerId) ||
    managers.find((m) =>
      (m.sector || '').toLowerCase().includes((sector.name || '').toLowerCase())
    ) || null

  const handleToggleSweeper = (id) => {
    setSelectedSweeperIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const handleBoundaryChange = (index, field, value) => {
    const newCoords = [...boundaryCoords]
    newCoords[index][field] = value
    setBoundaryCoords(newCoords)
  }

  const handleSave = () => {
    onUpdateSector?.({
      id: sector.id,
      name: newName,
      driverId: driverId || null,
      sweeperIds: selectedSweeperIds,
      managerId: managerId || null,
      boundaryCoords: boundaryCoords.filter(c => c.lat && c.lng)
    })
    setOpenEdit(false)
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this sector?')) {
      onDeleteSector?.({ id: sector.id })
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-8 w-full">
      <div className="flex items-center justify-between mb-6 pb-2 border-b-2 border-gray-200">
        <div className="flex items-center gap-3">
          <Link
            to="/sectors"
            className="h-10 w-10 rounded-xl border border-gray-200 text-gray-600 grid place-items-center hover:bg-gray-50"
            aria-label="Back"
          >
            <i className="fas fa-arrow-left" />
          </Link>
          <h2 className="text-2xl font-semibold text-gray-800">
            <i className="fas fa-layer-group mr-2 text-blue-600"></i>
            {sector.name}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="py-2 px-3 rounded-md text-white text-xs font-medium transition-colors duration-200 hover:opacity-90"
            style={{ backgroundColor: '#f39c12' }}
            onClick={() => setOpenEdit(true)}
          >
            Edit
          </button>
          <button
            className="py-2 px-3 rounded-md text-white text-xs font-medium transition-colors duration-200 hover:opacity-90"
            style={{ backgroundColor: '#e74c3c' }}
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow border p-4">
          <div className="text-lg font-semibold text-gray-800 mb-3">Zonal Manager</div>
          <div className="text-sm text-gray-700">
            {manager ? (
              <>
                <div className="font-medium">{manager.name}</div>
                <div>{manager.role}</div>
                <div>{manager.email}</div>
                <div>{manager.phone}</div>
              </>
            ) : (
              'Unassigned'
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow border p-4">
          <div className="text-lg font-semibold text-gray-800 mb-3">Driver</div>
          <div className="text-sm text-gray-700">
            {driver ? (
              <>
                <div className="font-medium">{driver.name}</div>
                <div>{driver.vehicle}</div>
                <div>{driver.status}</div>
              </>
            ) : (
              'Unassigned'
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow border p-4">
          <div className="text-lg font-semibold text-gray-800 mb-3">Sweepers</div>
          <div className="text-sm text-gray-700">
            {sectorSweepers.length ? (
              sectorSweepers.map((s) => (
                <div key={s.id} className="flex justify-between py-1">
                  <span className="font-medium">{s.name}</span>
                  <span className="text-gray-500">{s.status}</span>
                </div>
              ))
            ) : (
              'Unassigned'
            )}
          </div>
        </div>
      </div>

      {/* Geofencing Map Section */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <i className="fas fa-map-marked-alt text-blue-600"></i>
          Sector Geofence & Boundary
        </h3>
        {isLoaded ? (
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={polygonPath.length > 0 ? polygonPath[0] : defaultCenter}
            zoom={14}
            options={{
              styles: [{ featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] }]
            }}
          >
            {polygonPath.length > 0 && (
              <Polygon
                paths={polygonPath}
                options={{
                  fillColor: "#3498db",
                  fillOpacity: 0.2,
                  strokeColor: "#2980b9",
                  strokeOpacity: 1,
                  strokeWeight: 2,
                }}
              />
            )}
            {sectorBins
              .filter(bin => bin.latitude && bin.longitude && !isNaN(parseFloat(bin.latitude)) && !isNaN(parseFloat(bin.longitude)))
              .map(bin => (
              <Marker
                key={bin.id}
                position={{ lat: parseFloat(bin.latitude), lng: parseFloat(bin.longitude) }}
                icon={{
                  url: bin.fillLevel >= 80 ? 'https://maps.google.com/mapfiles/ms/icons/red-dot.png' : 'https://maps.google.com/mapfiles/ms/icons/green-dot.png',
                  scaledSize: new window.google.maps.Size(30, 30)
                }}
                title={bin.location}
              />
            ))}
          </GoogleMap>
        ) : (
          <div className="h-[400px] bg-gray-100 rounded-2xl flex items-center justify-center">
            <span className="text-gray-400">Loading Map...</span>
          </div>
        )}
        <p className="text-xs text-gray-500 mt-2 italic">Showing {sectorBins.length} bins filtered by boundary polygon.</p>
      </div>

      <div>
        <div className="text-lg font-semibold text-gray-800 mb-3">Dust Bins</div>
        <Dustbins bins={sectorBins} />
      </div>
      
      {openEdit && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpenEdit(false)} />
          <div className="absolute inset-0 flex items-start justify-center p-4 sm:p-6 overflow-y-auto">
            <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-gray-200">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
                <div className="text-lg font-semibold text-gray-900">Edit Sector</div>
                <button
                  type="button"
                  onClick={() => setOpenEdit(false)}
                  className="h-10 w-10 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50"
                  aria-label="Close"
                >
                  <i className="fas fa-times" />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sector Name</label>
                  <input
                    className="w-full border rounded-md px-3 py-2 text-sm"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assign Driver</label>
                  <select
                    className="w-full border rounded-md px-3 py-2 text-sm"
                    value={driverId}
                    onChange={(e) => setDriverId(e.target.value)}
                  >
                    <option value="">None</option>
                    {(drivers || []).map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sector Geofence (Click 4 points on map)
                  </label>
                  
                  {isLoaded ? (
                    <div className="mb-4">
                      <GoogleMap
                        mapContainerStyle={{ width: '100%', height: '250px', borderRadius: '12px', marginBottom: '10px' }}
                        center={polygonPath.length > 0 ? polygonPath[0] : defaultCenter}
                        zoom={14}
                        onClick={(e) => {
                          const newLat = e.latLng.lat();
                          const newLng = e.latLng.lng();
                          setBoundaryCoords(prev => {
                            const emptyIdx = prev.findIndex(c => !c.lat || !c.lng);
                            if (emptyIdx !== -1) {
                              const next = [...prev];
                              next[emptyIdx] = { lat: newLat, lng: newLng };
                              return next;
                            }
                            return prev;
                          });
                        }}
                      >
                        {boundaryCoords.filter(c => c.lat && c.lng).map((c, idx) => (
                          <Marker 
                            key={idx} 
                            position={{ lat: parseFloat(c.lat), lng: parseFloat(c.lng) }} 
                            label={`${idx + 1}`}
                          />
                        ))}
                        {boundaryCoords.filter(c => c.lat && c.lng).length >= 3 && (
                          <Polygon 
                            paths={boundaryCoords.filter(c => c.lat && c.lng).map(c => ({ lat: parseFloat(c.lat), lng: parseFloat(c.lng) }))}
                            options={{
                              fillColor: "#3498db",
                              fillOpacity: 0.3,
                              strokeColor: "#2980b9",
                              strokeWeight: 2,
                            }}
                          />
                        )}
                      </GoogleMap>
                      <button 
                        type="button"
                        className="text-[10px] font-bold text-red-500 uppercase tracking-widest hover:underline"
                        onClick={() => setBoundaryCoords([{ lat: '', lng: '' }, { lat: '', lng: '' }, { lat: '', lng: '' }, { lat: '', lng: '' }])}
                      >
                        Clear Points
                      </button>
                    </div>
                  ) : (
                    <div className="h-40 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 text-xs">
                      Loading Interactive Map...
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200">
                    {boundaryCoords.map((coord, idx) => (
                      <div key={idx} className="space-y-1">
                        <span className="text-[10px] font-bold text-blue-600 uppercase">Point {idx + 1}</span>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            placeholder="Lat"
                            className="w-full border rounded px-2 py-1 text-xs"
                            value={coord.lat}
                            onChange={(e) => handleBoundaryChange(idx, 'lat', e.target.value)}
                          />
                          <input
                            type="number"
                            placeholder="Lng"
                            className="w-full border rounded px-2 py-1 text-xs"
                            value={coord.lng}
                            onChange={(e) => handleBoundaryChange(idx, 'lng', e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Assign Sweepers</label>
                  <div className="max-h-40 overflow-auto border rounded-md p-2">
                    {(sweepers || []).map((s) => {
                      const checked = selectedSweeperIds.includes(s.id)
                      return (
                        <label key={s.id} className="flex items-center gap-2 py-1 px-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleSweeper(s.id)}
                          />
                          <span className="text-sm text-gray-800">{s.name} ({s.id})</span>
                        </label>
                      )
                    })}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assign Zonal Manager</label>
                  <select
                    className="w-full border rounded-md px-3 py-2 text-sm"
                    value={managerId}
                    onChange={(e) => setManagerId(e.target.value)}
                  >
                    <option value="">None</option>
                    {(managers || []).map((m) => (
                      <option key={m.id || m._id || m.email} value={m.id || m._id}>
                        {m.name} ({m.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    className="py-2 px-4 rounded-md border text-sm font-medium"
                    onClick={() => setOpenEdit(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="py-2 px-4 rounded-md text-white text-sm font-medium"
                    style={{ backgroundColor: '#2ecc71' }}
                    onClick={handleSave}
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
