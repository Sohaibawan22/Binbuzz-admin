import React, { useMemo, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { GoogleMap, useJsApiLoader, Marker, Polygon } from '@react-google-maps/api'

const libraries = ['geometry']

export default function Sectors({ sectors, drivers, sweepers, bins, managers, onAddSector, onUpdateSector, onDeleteSector }) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries: libraries
  })

  const defaultCenter = useMemo(() => {
    if (bins && bins.length > 0 && bins[0].latitude) {
      return { lat: parseFloat(bins[0].latitude), lng: parseFloat(bins[0].longitude) }
    }
    return { lat: 33.6844, lng: 73.0479 }
  }, [bins])


  const [openForm, setOpenForm] = useState(false)
  const [name, setName] = useState('')
  const [driverId, setDriverId] = useState('')
  const [selectedSweeperIds, setSelectedSweeperIds] = useState([])
  const [managerId, setManagerId] = useState('')
  const [editingSectorId, setEditingSectorId] = useState(null)
  const [boundaryCoords, setBoundaryCoords] = useState([
    { lat: '', lng: '' },
    { lat: '', lng: '' },
    { lat: '', lng: '' },
    { lat: '', lng: '' },
  ])

  const assignedDriverIds = useMemo(
    () => sectors.map((s) => s.driverId).filter(Boolean),
    [sectors]
  )
  const assignedSweeperIds = useMemo(
    () => sectors.flatMap((s) => s.sweeperIds || []),
    [sectors]
  )

  const availableDrivers = useMemo(
    () => drivers.filter((d) => !assignedDriverIds.includes(d.id)),
    [drivers, assignedDriverIds]
  )
  const availableSweepers = useMemo(
    () => sweepers.filter((s) => !assignedSweeperIds.includes(s.id)),
    [sweepers, assignedSweeperIds]
  )

  const sectorCounts = useMemo(() => {
    const map = {}
    ;(bins || []).forEach((b) => {
      map[b.sector] = (map[b.sector] || 0) + 1
    })
    return map
  }, [bins])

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

  const handleSubmit = () => {
    if (!name.trim()) return
    const payload = {
      name: name.trim(),
      driverId: driverId || null,
      sweeperIds: selectedSweeperIds,
      managerId: managerId || null,
      boundaryCoords: boundaryCoords.filter(c => c.lat && c.lng)
    }

    if (editingSectorId) {
      onUpdateSector?.({
        id: editingSectorId,
        ...payload
      })
    } else {
      onAddSector?.(payload)
    }
    setName('')
    setDriverId('')
    setSelectedSweeperIds([])
    setManagerId('')
    setEditingSectorId(null)
    setBoundaryCoords([
      { lat: '', lng: '' },
      { lat: '', lng: '' },
      { lat: '', lng: '' },
      { lat: '', lng: '' },
    ])
    setOpenForm(false)
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-4 md:p-6 mb-6 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-semibold text-gray-800">
            <i className="fas fa-layer-group mr-2 text-emerald-600"></i>
            Sectors
          </h2>
          <p className="text-sm text-gray-500 mt-1">Manage and assign resources to sectors</p>
        </div>
        <button
          className="py-2 px-4 rounded-lg text-white text-sm font-medium bg-emerald-600 hover:bg-emerald-700 transition-colors duration-200 shadow-sm hover:shadow-md w-full sm:w-auto flex items-center justify-center gap-2"
          onClick={() => setOpenForm(true)}
        >
          <i className="fas fa-plus"></i>
          Add Sector
        </button>
      </div>

      {/* Mobile Cards View */}
      <div className="block md:hidden space-y-4">
        {sectors.map((s) => {
          const d = drivers.find((x) => x.id === s.driverId)
          const sweeperNames = (s.sweeperIds || [])
            .map((id) => sweepers.find((x) => x.id === id)?.name)
            .filter(Boolean)
          const manager =
            managers?.find((m) => m.id === s.managerId) ||
            managers?.find((m) =>
              (m.sector || '').toLowerCase().includes((s.name || '').toLowerCase())
            )
          return (
            <div key={s.name} className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 hover:shadow-md transition-shadow duration-200">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-medium text-gray-900">
                  <Link
                    to={`/sectors/${encodeURIComponent(s.name)}`}
                    className="text-emerald-600 hover:text-emerald-800 hover:underline"
                  >
                    {s.name}
                  </Link>
                </h3>
                <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                  {sectorCounts[s.name] || 0} bins
                </span>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <i className="fas fa-user text-gray-400 w-4"></i>
                  <span className="font-medium text-gray-700">Driver:</span>
                  <span className="text-gray-600">{d ? d.name : 'Unassigned'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <i className="fas fa-user-tie text-gray-400 w-4"></i>
                  <span className="font-medium text-gray-700">Manager:</span>
                  <span className="text-gray-600">{manager ? manager.name : 'Unassigned'}</span>
                </div>
                <div className="flex items-start gap-2">
                  <i className="fas fa-broom text-gray-400 w-4 mt-0.5"></i>
                  <div>
                    <span className="font-medium text-gray-700">Sweepers:</span>
                    <p className="text-gray-600">
                      {sweeperNames.length ? sweeperNames.join(', ') : 'Unassigned'}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 pt-3 border-t border-gray-100">
                <Link
                  to={`/sectors/${encodeURIComponent(s.name)}`}
                  className="w-full py-2 px-3 rounded-md text-white text-sm font-medium bg-emerald-600 hover:bg-emerald-700 transition-colors duration-200 flex items-center justify-center gap-2"
                >
                  <i className="fas fa-eye"></i>
                  View Details
                </Link>
              </div>
            </div>
          )
        })}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Sector
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Bins
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Driver
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Zonal Manager
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Sweepers
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sectors.map((s) => {
                const d = drivers.find((x) => x.id === s.driverId)
                const sweeperNames = (s.sweeperIds || [])
                  .map((id) => sweepers.find((x) => x.id === id)?.name)
                  .filter(Boolean)
                const manager =
                  managers?.find((m) => m.id === s.managerId) ||
                  managers?.find((m) =>
                    (m.sector || '').toLowerCase().includes((s.name || '').toLowerCase())
                  )
                return (
                  <tr key={s.name} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                          <i className="fas fa-map-marker-alt text-emerald-600 text-sm"></i>
                        </div>
                        <div className="ml-4">
                          <Link
                            to={`/sectors/${encodeURIComponent(s.name)}`}
                            className="text-sm font-medium text-emerald-600 hover:text-emerald-800 hover:underline"
                          >
                            {s.name}
                          </Link>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-emerald-100 text-emerald-800">
                        {sectorCounts[s.name] || 0}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-6 w-6 bg-gray-100 rounded-full flex items-center justify-center">
                          <i className="fas fa-user text-gray-400 text-xs"></i>
                        </div>
                        <div className="ml-3">
                          <p className="text-sm text-gray-900">{d ? d.name : 'Unassigned'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-6 w-6 bg-gray-100 rounded-full flex items-center justify-center">
                          <i className="fas fa-user-tie text-gray-400 text-xs"></i>
                        </div>
                        <div className="ml-3">
                          <p className="text-sm text-gray-900">{manager ? manager.name : 'Unassigned'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs">
                        {sweeperNames.length ? (
                          <div className="flex flex-wrap gap-1">
                            {sweeperNames.map((name, idx) => (
                              <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs">
                                {name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-gray-500 italic">Unassigned</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <Link
                        to={`/sectors/${encodeURIComponent(s.name)}`}
                        className="text-emerald-600 hover:text-emerald-900 hover:bg-emerald-50 px-3 py-2 rounded-md transition-colors duration-200 flex items-center gap-2"
                      >
                        <i className="fas fa-arrow-right"></i>
                        Details
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {openForm && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpenForm(false)} />
          <div className="absolute inset-0 flex items-start justify-center p-4 sm:p-6 overflow-y-auto">
            <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-gray-200">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
                <div className="text-lg font-semibold text-gray-900">
                  {editingSectorId ? 'Edit Sector' : 'Add New Sector'}
                </div>
                <button
                  type="button"
                  onClick={() => setOpenForm(false)}
                  className="h-10 w-10 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors duration-200 flex items-center justify-center"
                  aria-label="Close"
                >
                  <i className="fas fa-times" />
                </button>
              </div>
              <div className="p-5 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sector Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all duration-200"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Sector 4, Downtown Zone"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Assign Driver</label>
                  <select
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all duration-200"
                    value={driverId}
                    onChange={(e) => setDriverId(e.target.value)}
                  >
                    <option value="">Select a driver</option>
                    {availableDrivers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.id})
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    {availableDrivers.length} driver(s) available
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Assign Zonal Manager</label>
                  <select
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all duration-200"
                    value={managerId}
                    onChange={(e) => setManagerId(e.target.value)}
                  >
                    <option value="">Select a manager</option>
                    {(managers || []).map((m) => (
                      <option key={m.id || m._id || m.email} value={m.id || m._id}>
                        {m.name} ({m.email})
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
                        mapContainerStyle={{ width: '100%', height: '300px', borderRadius: '12px', marginBottom: '10px' }}
                        center={defaultCenter}
                        zoom={12}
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
                              fillColor: "#10b981",
                              fillOpacity: 0.3,
                              strokeColor: "#059669",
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

                  <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                    {boundaryCoords.map((coord, idx) => (
                      <div key={idx} className="space-y-2">
                        <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Point {idx + 1}</span>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            placeholder="Lat"
                            className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 outline-none"
                            value={coord.lat}
                            onChange={(e) => handleBoundaryChange(idx, 'lat', e.target.value)}
                          />
                          <input
                            type="number"
                            placeholder="Lng"
                            className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 outline-none"
                            value={coord.lng}
                            onChange={(e) => handleBoundaryChange(idx, 'lng', e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-gray-400 mt-2 italic">Click on the map or enter manually to define the boundary.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Assign Sweepers</label>
                  <div className="border border-gray-300 rounded-lg overflow-hidden">
                    <div className="max-h-48 overflow-y-auto p-2">
                      {availableSweepers.map((s) => {
                        const checked = selectedSweeperIds.includes(s.id)
                        return (
                          <label 
                            key={s.id} 
                            className={`flex items-center gap-3 py-2.5 px-3 rounded-md hover:bg-gray-50 cursor-pointer transition-colors duration-150 ${
                              checked ? 'bg-emerald-50 border border-emerald-200' : ''
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleToggleSweeper(s.id)}
                              className="h-4 w-4 text-emerald-600 rounded focus:ring-emerald-500 border-gray-300"
                            />
                            <div>
                              <span className="text-sm font-medium text-gray-800">{s.name}</span>
                              <span className="text-xs text-gray-500 block">ID: {s.id}</span>
                            </div>
                          </label>
                        )
                      })}
                      {availableSweepers.length === 0 && (
                        <div className="text-center py-4 text-gray-500 text-sm">
                          <i className="fas fa-users-slash text-lg mb-2 block"></i>
                          No available sweepers
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {selectedSweeperIds.length} sweeper(s) selected
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    className="py-2.5 px-5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                    onClick={() => setOpenForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="py-2.5 px-5 rounded-lg text-white text-sm font-medium bg-green-600 hover:bg-green-700 transition-colors duration-200 shadow-sm hover:shadow-md flex items-center justify-center gap-2"
                    onClick={handleSubmit}
                  >
                    <i className="fas fa-save"></i>
                    {editingSectorId ? 'Update Sector' : 'Create Sector'}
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