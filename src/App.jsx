import './App.css'
import Navbar from './components/common/Navbar'
import ControlBar from './components/common/ControlBar'
import BinStatus from './screens/Dashboard/DashboardScreen'
import Manger from './screens/ZonalManagers/ZonalManagersScreen'
import Driver from './screens/Drivers/DriversScreen'
import Sweeper from './screens/Sweepers/SweepersScreen'
import NewDrivers from './screens/Drivers/NewDriversScreen'
import NewSweepers from './screens/Sweepers/NewSweepersScreen'
import NewZonalManagers from './screens/ZonalManagers/NewZonalManagersScreen'
import Sectors from './screens/Sectors/SectorsScreen'
import SectorView from './screens/Sectors/SectorViewScreen'
import MapSection from './components/maps/MapSection'
import DustbinDetail from './screens/Bins/DustbinDetailScreen'
import { useEffect, useMemo, useState } from 'react'
import { driversData, sweepers as sweepersData, binsData } from './utils/constants'
import {
  Routes,
  Route,
} from "react-router-dom";
import { io } from 'socket.io-client';
import { API_BASE, SOCKET_URL } from './config/api';

// Removed hardcoded fallback
// const API_BASE = import.meta.env.VITE_API_URL || 'http://192.168.8.103:5000/api';


console.log('🔗 Connecting to Backend at:', API_BASE);

function App() {
  const authHeaders = useMemo(() => {
    const token =
      localStorage.getItem('token') ||
      localStorage.getItem('authToken') ||
      localStorage.getItem('jwt') ||
      sessionStorage.getItem('token') ||
      sessionStorage.getItem('authToken') ||
      sessionStorage.getItem('jwt');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  const mapDriver = (d) => {
    if (!d) return { id: 'ERR', name: 'Unknown' }
    const name = [d.firstName, d.lastName].filter(Boolean).join(' ') || d.name || 'Driver'
    return {
      id: d._id || d.id || d.username || name,
      name,
      vehicle: d.vehicle || 'N/A',
      route: d.currentRoute || 'N/A',
      status: d.isOnDuty ? 'On Route' : 'Off Duty',
      lastUpdate: d.updatedAt ? new Date(d.updatedAt).toLocaleString() : 'Just now',
      latitude: d.latitude,
      longitude: d.longitude,
      phone: d.phone || d.phoneNumber || d.mobile || d.username || 'N/A',
      email: d.email || 'N/A',
      raw: d
    }
  }
  const mapSweeper = (s) => {
    return {
      id: s.sweeperUserId || s._id || s.id,
      name: s.name || 'Sweeper',
      area: s.area || s.dutyLocation || 'N/A',
      status: s.status === 'active' ? 'On Duty' : s.status === 'Pending' ? 'Pending' : (s.status || 'On Duty'),
      actionBtn: 'View Log',
      phone: s.phone || s.phoneNumber || s.mobile || 'N/A',
      email: s.email || 'N/A',
      raw: s,
      activeDuty: s.activeDutyId ? {
        title: s.dutyTitle || s.dutyLocation || 'Active Task',
        description: s.dutyDescription || 'No description provided.',
        status: s.dutyStatus,
        approvalStatus: s.approvalStatus,
        beforePhoto: s.beforePhoto,
        afterPhoto: s.afterPhoto,
        rejectionReason: s.rejectionReason
      } : null
    }
  }
  const mapSector = (s) => {
    if (!s) return { id: 'ERR', name: 'Unknown' }
    return {
      id: s._id || s.id,
      name: s.name || 'Unnamed Sector',
      driverId: s.driverId?._id || s.driverId || null,
      sweeperIds: Array.isArray(s.sweeperIds) ? s.sweeperIds.map((x) => x?._id || x) : [],
      managerId: s.managerId?._id || s.managerId || null,
      managerEmail: s.managerEmail || null,
    }
  }
  const mapManager = (m) => {
    if (!m) return { id: 'ERR', name: 'Unknown' }
    return {
      id: m._id || m.id,
      name: m.name || 'Manager',
      role: m.role || 'Zonal Manager',
      status: m.status || 'Active',
      email: m.email || 'N/A',
      phone: m.phone || 'N/A',
      sector: m.sector || 'N/A',
    }
  }
  const mapBin = (b) => {
    if (!b) return { id: 'ERR', location: 'Unknown', fillLevel: 0, status: 'Empty', color: '#2ecc71' }
    const rawLevel = b.fillLevel !== undefined ? b.fillLevel : b.level;
    const level = !isNaN(Number(rawLevel)) ? Number(rawLevel) : 0;
    let statusText = 'Empty'
    let color = '#2ecc71'
    let button = 'NO ACTION NEEDED'
    const normalizedStatus = String(b.status || '').trim().toLowerCase();
    if (level === 100 || normalizedStatus === 'urgent') {
      statusText = 'FULL!'
      color = '#c0392b'
      button = 'EMERGENCY DISPATCH'
    } else if (level >= 75 || normalizedStatus === 'full' || normalizedStatus === 'partially full') {
      statusText = 'High Alert'
      color = '#d35400'
      button = 'DISPATCH SOON'
    } else if (level >= 60) {
      statusText = 'Monitoring'
      color = '#f39c12'
      button = 'SCHEDULE FOR TOMORROW'
    }
    let location = b.location || '';
    if (!location && (b.latitude || b.longitude)) {
      location = `Lat: ${b.latitude}, Lng: ${b.longitude}`;
    }
    if (!location && b.sectorName) {
      location = b.sectorName;
    }
    return {
      id: b.binId || b.bin || b.number || b._id || '',
      location: location,
      fillLevel: level,
      level,
      sector: b.sectorName || b.sector || '',
      status: statusText,
      color,
      button,
      latitude: b.latitude,
      longitude: b.longitude,
      raw: b
    }
  }

  const [drivers, setDrivers] = useState(driversData)
  const [sweepers, setSweepers] = useState(sweepersData)
  const [bins, setBins] = useState([])
  const [managers, setManagers] = useState([])
  const [sectors, setSectors] = useState([])
  const [pendingDrivers, setPendingDrivers] = useState([])
  const [pendingSweepers, setPendingSweepers] = useState([])
  const [pendingManagers, setPendingManagers] = useState([])

  const [loading, setLoading] = useState(true)

  const tryLoad = async () => {
    // setLoading(true) // Don't show full screen loader on socket updates
    const fetchResource = async (path, defaultValue = [], options = {}) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

      try {
        console.log(`📡 Fetching: ${path}...`);
        const res = await fetch(`${API_BASE}${path}?_=${Date.now()}`, {
          signal: controller.signal,
          headers: {
            ...authHeaders
          }
        })
        clearTimeout(timeoutId);
        
        if (!res.ok) {
          console.warn(`⚠️ Failed to fetch ${path}: HTTP ${res.status}`);
          if (options.required) {
            throw new Error(`Required endpoint failed: ${path} (${res.status})`);
          }
          return defaultValue;
        }
        
        const json = await res.json()
        const data = json?.data !== undefined ? json.data : json
        console.log(`✅ Success: ${path} (${Array.isArray(data) ? data.length : 'object'} items)`);
        return Array.isArray(data) ? data : defaultValue
      } catch (err) {
        clearTimeout(timeoutId);
        console.error(`❌ Error fetching ${path}:`, err.name === 'AbortError' ? 'Timeout' : err.message)
        return defaultValue
      }
    }

    try {
      const [
        binsArr,
        driversArr,
        legacySweepers,
        pendingSArr,
        sectorsArr,
        managersArr,
        pendingMArr,
        pendingDArr
      ] = await Promise.all([
        fetchResource('/bins', [], { required: true }),
        fetchResource('/drivers', driversData),
        fetchResource('/sweepers', sweepersData),
        fetchResource('/admin/pending-sweepers', []),
        fetchResource('/sectors', []),
        fetchResource('/auth/managers', []),
        fetchResource('/auth/pending-managers', []),
        fetchResource('/drivers/pending', [])
      ])

      if (Array.isArray(binsArr)) setBins(binsArr.map(mapBin));
      if (Array.isArray(driversArr)) setDrivers(driversArr.map(mapDriver));
      if (Array.isArray(pendingDArr)) setPendingDrivers(pendingDArr.map(mapDriver));
      
      // Use only legacy sweepers for the main list as requested
      setSweepers((legacySweepers || []).map(mapSweeper));
      
      if (Array.isArray(pendingSArr)) setPendingSweepers(pendingSArr.map(mapSweeper));
      if (Array.isArray(sectorsArr)) setSectors(sectorsArr.map(mapSector));
      if (Array.isArray(managersArr)) setManagers(managersArr.map(mapManager));
      if (Array.isArray(pendingMArr)) setPendingManagers(pendingMArr.map(mapManager));
    } catch (err) {
      console.error('Critical failure during data sync:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    tryLoad()

    // 🔌 Socket.io for Real-time Updates
    console.log('🔌 Attempting Socket Connection to:', SOCKET_URL);
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true
    });

    socket.on('connect', () => {
      console.log('✅ Socket Connected! ID:', socket.id);
    });

    socket.on('connect_error', (err) => {
      console.error('❌ Socket Connection Error:', err.message);
    });

    // 🚀 Listen for individual bin updates from sensors
    socket.on('bin-update', (updatedBinData) => {
      console.log('📡 [Socket] Received bin-update:', updatedBinData);
      
      const mapped = mapBin(updatedBinData);
      console.log('🛠️ [Socket] Mapped Bin Data:', mapped);
      
      // Update local state efficiently
      setBins((prevBins) => {
        const index = prevBins.findIndex(b => b.id === mapped.id);
        if (index !== -1) {
          console.log(`📝 [Socket] Updating existing bin index: ${index}`);
          const newBins = [...prevBins];
          newBins[index] = mapped;
          return newBins;
        }
        console.log(`📝 [Socket] Adding new bin to state`);
        return [mapped, ...prevBins];
      });

      // 🚨 High Level Alert Logic
      if (mapped.level >= 75) {
        console.log('🚨 [Socket] HIGH LEVEL ALERT TRIGGERED');
        setTimeout(() => {
          alert(`⚠️ HIGH LEVEL ALERT: Bin ${mapped.id} is ${mapped.level.toFixed(1)}% full!`);
        }, 100);
      }
    });

    // Listen for any data update event (re-fetch all)
    socket.on('data_updated', (payload) => {
      const resource = payload?.resource;
      console.log('🔄 [Socket] data_updated received:', resource);
      // Keep all admin widgets in sync; this also recovers if a bin-update event is missed.
      if (!resource || ['bins', 'drivers', 'sweepers', 'sectors', 'managers'].includes(resource)) {
        tryLoad();
      }
    });

    // Specific events
    socket.on('sweeper_signup', () => { console.log('👤 Sweeper Signup'); tryLoad(); });
    socket.on('driver_signup', () => { console.log('🚚 Driver Signup'); tryLoad(); });
    socket.on('manager_approved', () => { console.log('👨‍💼 Manager Approved'); tryLoad(); });

    return () => {
      socket.off('bin-update');
      socket.off('data_updated');
      socket.off('connect');
      socket.off('connect_error');
      socket.disconnect();
    };
  }, [])



  useEffect(() => {
    // Keep the periodic refresh as a fallback, but increase interval to 30s 
    // since sockets now handle the bulk of real-time updates
    const interval = setInterval(async () => {
      try {
        const r2 = await fetch(`${API_BASE}/drivers`)
        const json = await r2.json()
        const data = json?.data !== undefined ? json.data : json
        if (Array.isArray(data)) {
          setDrivers(data.map(mapDriver))
        }
      } catch {
        // ignore
      }
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleApproveDriver = async (id) => {
    if (!id) return
    try {
      const res = await fetch(`${API_BASE}/drivers/${id}/approve`, { method: 'PATCH' })
      const json = await res.json()
      if (!res.ok || !json?.success) {
        alert('Driver Approval failed: ' + (json.message || 'Unknown error'))
        return
      }

      alert('Driver Approved successfully!')
      const approved = json.data
      setPendingDrivers((prev) => prev.filter((x) => x.id !== id))
      setDrivers((prev) => [
        ...prev,
        {
          id: approved._id || approved.id || id,
          name: [approved.firstName, approved.lastName].filter(Boolean).join(' ') || approved.name,
          vehicle: approved.vehicle || 'N/A',
          route: approved.currentRoute || 'N/A',
          status: approved.isOnDuty ? 'On Route' : 'Off Duty',
          lastUpdate: approved.updatedAt ? new Date(approved.updatedAt).toLocaleString() : 'Just now',
        },
      ])
    } catch (err) {
      alert('Network Error during driver approval.')
      console.error('Error approving driver:', err)
    }
  }

  const handleApproveSweeper = async (id) => {
    if (!id) return
    try {
      const res = await fetch(`${API_BASE}/sweepers/${id}/approve`, { method: 'PATCH' })
      const json = await res.json()
      if (!res.ok || !json?.success) {
        alert('Sweeper Approval failed: ' + (json.message || 'Unknown error'))
        return
      }

      alert('Sweeper Approved successfully!')
      const approved = json.data
      setPendingSweepers((prev) => prev.filter((x) => x.id !== id))
      setSweepers((prev) => [
        ...prev,
        {
          id: approved._id || approved.id || id,
          name: approved.name,
          area: approved.area || 'N/A',
          status: 'On Duty',
          actionBtn: 'View Log',
        },
      ])
    } catch (err) {
      alert('Network Error during sweeper approval.')
      console.error('Error approving sweeper:', err)
    }
  }

  const handleApproveManager = async (idOrEmail, assignedSector) => {
    const m = pendingManagers.find((x) => x.id === idOrEmail || x.email === idOrEmail)
    if (!m) {
      alert('Manager not found in local list.')
      return
    }

    try {
      const sector = assignedSector || m.sector || 'General'
      const targetId = m.id || m._id

      if (!targetId) {
        alert('Invalid Manager ID')
        return
      }

      const res = await fetch(`${API_BASE}/auth/approve/${targetId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sector })
      })

      const json = await res.json()
      if (!res.ok || !json.success) {
        alert('Approval failed: ' + (json.message || 'Unknown error'))
        console.error('Approval failed:', json.message)
        return
      }

      alert('Manager Approved successfully!')
      const approved = json.data
      setPendingManagers((prev) => prev.filter((x) => (x.id || x.email) !== (m.id || m.email)))
      setManagers((prev) => [
        ...prev,
        {
          id: approved._id || approved.id,
          name: approved.name,
          role: approved.role || 'Zonal Manager',
          status: 'Active',
          email: approved.email,
          phone: approved.phone || '',
          sector: approved.sector,
        },
      ])
    } catch (err) {
      alert('Network Error during approval.')
      console.error('Error approving manager:', err)
    }
  }
  const handleAddSector = async ({ name, driverId, sweeperIds, managerId, boundaryCoords }) => {
    if (!name) return
    try {
      const res = await fetch(`${API_BASE}/sectors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          driverId: driverId || null,
          sweeperIds: sweeperIds || [],
          managerId: managerId || null,
          boundaryCoords: boundaryCoords || [],
        }),
      })
      const json = await res.json()
      if (!res.ok || !json?.success) {
        alert(`Failed to create sector: ${json.error || json.message || 'Unknown error'}`);
        return;
      }
      const created = json.data
      setSectors((prev) => [...prev, {
        id: created._id || created.id,
        name: created.name,
        driverId: created.driverId || null,
        sweeperIds: created.sweeperIds || [],
        managerId: created.managerId || null,
        managerEmail: created.managerEmail || null,
      }])
      setDrivers((prev) => prev.map((d) =>
        (d.id === (created.driverId?._id || created.driverId)) ? { ...d, route: created.name } : d
      ))
      setSweepers((prev) => prev.map((s) =>
        (created.sweeperIds || []).some((id) => (id?._id || id) === s.id) ? { ...s, area: created.name } : s
      ))
      alert('Sector created successfully!');
    } catch (err) {
      alert('Network Error during sector creation.');
      console.error(err);
    }
  }
  const handleUpdateSector = async ({ id, name, driverId, sweeperIds, managerId, boundaryCoords }) => {
    if (!id) return
    try {
      const res = await fetch(`${API_BASE}/sectors/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          driverId: driverId || null,
          sweeperIds: sweeperIds || [],
          managerId: managerId || null,
          boundaryCoords: boundaryCoords || [],
        }),
      })
      const json = await res.json()
      if (!res.ok || !json?.success) {
        alert(`Failed to update sector: ${json.error || json.message || 'Unknown error'}`);
        return;
      }
      const updated = json.data
      setSectors((prev) => prev.map((s) =>
        s.id === id ? {
          ...s,
          name: updated.name,
          driverId: updated.driverId || null,
          sweeperIds: updated.sweeperIds || [],
          managerId: updated.managerId || null,
          managerEmail: updated.managerEmail || null,
        } : s
      ))
      if (updated.driverId) {
        setDrivers((prev) => prev.map((d) =>
          d.id === (updated.driverId?._id || updated.driverId) ? { ...d, route: updated.name } : d
        ))
      }
      if (Array.isArray(updated.sweeperIds)) {
        const ids = updated.sweeperIds.map((x) => x?._id || x)
        setSweepers((prev) => prev.map((sw) =>
          ids.includes(sw.id) ? { ...sw, area: updated.name } : sw
        ))
      }
      alert('Sector updated successfully!');
    } catch (err) {
      alert('Network Error during sector update.');
      console.error(err);
    }
  }
  const handleDeleteSector = async ({ id }) => {
    if (!id) return
    try {
      const res = await fetch(`${API_BASE}/sectors/${id}`, { method: 'DELETE' })
      if (!res.ok) return
      setSectors((prev) => prev.filter((s) => s.id !== id))
    } catch {
      // no-op
    }
  }
  const handleAssignDriverToSector = async ({ driverId, sectorName }) => {
    if (!driverId || !sectorName) return
    try {
      const sector = sectors.find((s) => s.name === sectorName)
      if (!sector) return
      const res = await fetch(`${API_BASE}/sectors/${sector.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ driverId }),
      })
      const json = await res.json()
      if (!res.ok || !json?.success) return
      const updated = json.data
      setSectors((prev) => prev.map((s) =>
        s.id === sector.id ? { ...s, driverId: updated.driverId || driverId } : s
      ))
      setDrivers((prev) => prev.map((d) =>
        d.id === driverId ? { ...d, route: sectorName } : d
      ))
    } catch {
      // no-op
    }
  }
  if (loading) {
    return (
      <div className="fixed inset-0 z-[200] bg-white flex flex-col items-center justify-center">
        <div className="relative">
          <div className="h-24 w-24 rounded-full border-4 border-slate-100 border-t-emerald-600 animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <i className="fas fa-database text-emerald-600 text-2xl animate-pulse"></i>
          </div>
        </div>
        <h2 className="mt-8 text-xl font-black text-slate-800 tracking-tight uppercase">BinBuzz Admin</h2>
        <p className="mt-2 text-sm font-bold text-slate-400 uppercase tracking-widest animate-pulse">Synchronizing with Database...</p>
      </div>
    );
  }

  return (
    <>
      <Navbar bins={bins} />
      <div className="flex flex-row gap-6 p-6">
        <ControlBar />
        <main className="flex-1 min-w-0 bg-white/70 backdrop-blur-sm rounded-[2rem] border border-white shadow-premium p-5">
          <Routes>
            <Route exact path="/" element={<BinStatus bins={bins} sectors={sectors} />
            } />
            <Route path="/manger" element={<Manger managers={managers} />
            } />
            <Route path="/driver" element={<Driver drivers={drivers} setDrivers={setDrivers} sectors={sectors} onAssignDriverToSector={handleAssignDriverToSector} />
            } />
            <Route path="/sweeper" element={<Sweeper sweepers={sweepers} />
            } />
            <Route path="/new-drivers" element={<NewDrivers pendingDrivers={pendingDrivers} onApprove={handleApproveDriver} />
            } />
            <Route path="/new-sweepers" element={<NewSweepers pendingSweepers={pendingSweepers} onApprove={() => {
              setTimeout(() => { tryLoad() }, 500);
            }} />
            } />
            <Route path="/new-managers" element={<NewZonalManagers pendingManagers={pendingManagers} sectors={sectors} onApprove={handleApproveManager} />
            } />
            <Route path="/sectors" element={<Sectors sectors={sectors} drivers={drivers} sweepers={sweepers} bins={bins} managers={managers} onAddSector={handleAddSector} onUpdateSector={handleUpdateSector} onDeleteSector={handleDeleteSector} />
            } />
            <Route path="/sectors/:name" element={<SectorView sectors={sectors} drivers={drivers} sweepers={sweepers} managers={managers} bins={bins} onUpdateSector={handleUpdateSector} onDeleteSector={handleDeleteSector} />
            } />
            <Route path="/map-section" element={<MapSection bins={bins} drivers={drivers} sectors={sectors} />} />
            <Route path="/bin/:binId" element={<DustbinDetail bins={bins} sectors={sectors} managers={managers} drivers={drivers} />} />


          </Routes>
        </main>
      </div>
    </>
  )
}

export default App
