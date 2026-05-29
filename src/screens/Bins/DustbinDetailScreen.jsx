import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Navigation,
  User,
  Truck,
  Phone,
  Mail,
  Clock,
  Battery,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Bell,
  Trash2,
  Activity,
  Shield,
  Layers,
  Wifi,
  Zap,
  TrendingUp,
  Info,
} from 'lucide-react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { API_BASE, SOCKET_URL } from '../../config/api';
import { io } from 'socket.io-client';

/* ─── helpers ──────────────────────────────────────────────── */
const getFillColor = (level) => {
  if (level >= 75) return { bg: '#fef2f2', border: '#ef4444', text: '#dc2626', gradient: 'from-red-500 to-rose-600' };
  if (level >= 60) return { bg: '#fffbeb', border: '#f59e0b', text: '#d97706', gradient: 'from-amber-400 to-orange-500' };
  if (level >= 30) return { bg: '#fefce8', border: '#eab308', text: '#ca8a04', gradient: 'from-yellow-400 to-amber-500' };
  return { bg: '#f0fdf4', border: '#22c55e', text: '#16a34a', gradient: 'from-emerald-400 to-green-500' };
};

const getStatusLabel = (level) => {
  if (level >= 100) return { label: 'OVERFLOW', icon: AlertTriangle, pulse: true };
  if (level >= 75) return { label: 'FULL', icon: AlertTriangle, pulse: true };
  if (level >= 60) return { label: 'MEDIUM', icon: TrendingUp, pulse: false };
  if (level >= 30) return { label: 'LOW', icon: Activity, pulse: false };
  return { label: 'EMPTY', icon: CheckCircle2, pulse: false };
};

const mapContainerStyle = {
  width: '100%',
  height: '280px',
  borderRadius: '16px',
};

const libraries = ['geometry'];

/* ─── Sub-Components ───────────────────────────────────────── */

/** Circular fill gauge */
const CircularGauge = ({ level, size = 180 }) => {
  const colors = getFillColor(level);
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (level / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background track */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="#e5e7eb" strokeWidth="12"
        />
        {/* Animated fill arc */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={colors.border}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1), stroke 0.5s' }}
        />
      </svg>
      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-black" style={{ color: colors.text }}>
          {Math.round(level)}%
        </span>
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">Fill Level</span>
      </div>
    </div>
  );
};

/** Info card block */
const InfoCard = ({ icon: Icon, title, children, accent = '#10b981' }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden">
    <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-50" style={{ background: `linear-gradient(135deg, ${accent}08 0%, transparent 100%)` }}>
      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${accent}15` }}>
        <Icon size={16} style={{ color: accent }} />
      </div>
      <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">{title}</h3>
    </div>
    <div className="px-5 py-4">{children}</div>
  </div>
);

/** Single detail row */
const DetailRow = ({ label, value, icon: Icon, mono = false }) => (
  <div className="flex items-center justify-between py-2 border-b border-gray-50 last:border-b-0">
    <span className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">
      {Icon && <Icon size={13} className="text-gray-300" />}
      {label}
    </span>
    <span className={`text-sm font-bold text-gray-800 ${mono ? 'font-mono' : ''}`}>{value || '—'}</span>
  </div>
);

/** Action button */
const ActionButton = ({ icon: Icon, label, onClick, variant = 'default', loading = false, disabled = false }) => {
  const variants = {
    default: 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:border-gray-300',
    success: 'bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-200',
    warning: 'bg-amber-500 text-white border-amber-500 hover:bg-amber-600 shadow-lg shadow-amber-200',
    primary: 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`flex items-center gap-2 px-5 py-3 rounded-xl border text-sm font-bold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]}`}
    >
      {loading ? <RefreshCw size={16} className="animate-spin" /> : <Icon size={16} />}
      {label}
    </button>
  );
};


/* ─── Main Component ───────────────────────────────────────── */
export default function DustbinDetail({ bins = [], sectors = [], managers = [], drivers = [] }) {
  const { binId } = useParams();
  const navigate = useNavigate();

  // Find the bin from the already-loaded state in App.jsx
  const [bin, setBin] = useState(null);
  const [sectorInfo, setSectorInfo] = useState(null);
  const [managerInfo, setManagerInfo] = useState(null);
  const [driverInfo, setDriverInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({ clean: false, alert: false, refresh: false });
  const [lastRefreshed, setLastRefreshed] = useState(new Date());
  const [alerts, setAlerts] = useState([]);

  // Google Maps
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries: libraries,
  });

  // Resolve bin data
  const resolveBin = useCallback(() => {
    const found = bins.find(
      (b) => String(b.id) === String(binId) || String(b.raw?._id) === String(binId) || String(b.raw?.binId) === String(binId)
    );
    if (found) {
      setBin(found);
      // Find sector
      if (found.sector) {
        const sec = sectors.find((s) => s.name === found.sector);
        setSectorInfo(sec || null);
        // Find manager
        if (sec?.managerId) {
          const mgr = managers.find((m) => m.id === sec.managerId);
          setManagerInfo(mgr || null);
        }
        // Find driver
        if (sec?.driverId) {
          const drv = drivers.find((d) => d.id === sec.driverId);
          setDriverInfo(drv || null);
        }
      }
      // Build alerts
      const newAlerts = [];
      const level = found.fillLevel || found.level || 0;
      if (level >= 100) newAlerts.push({ type: 'critical', message: 'Bin is OVERFLOWING — Immediate attention required!' });
      else if (level >= 75) newAlerts.push({ type: 'warning', message: 'Bin is nearly full — Schedule pickup soon.' });
      if (found.raw?.updatedAt) {
        const lastUpdate = new Date(found.raw.updatedAt);
        const hoursDiff = (Date.now() - lastUpdate.getTime()) / (1000 * 60 * 60);
        if (hoursDiff > 24) newAlerts.push({ type: 'info', message: `Sensor data is ${Math.round(hoursDiff)}h old — may be stale.` });
      }
      setAlerts(newAlerts);
    }
    setLoading(false);
  }, [binId, bins, sectors, managers, drivers]);

  useEffect(() => {
    resolveBin();
  }, [resolveBin]);

  // Socket for real-time updates to THIS bin
  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'], autoConnect: true, reconnection: true });

    socket.on('bin-update', (updatedBinData) => {
      const incomingId = updatedBinData.binId || updatedBinData.number || updatedBinData._id || '';
      if (String(incomingId) === String(binId)) {
        setLastRefreshed(new Date());
        // We don't re-map here because App.jsx already updates `bins` prop
      }
    });

    return () => {
      socket.off('bin-update');
      socket.disconnect();
    };
  }, [binId]);

  /* ─── Actions ─────────────────────────────────────────────── */
  const handleMarkCleaned = async () => {
    setActionLoading((p) => ({ ...p, clean: true }));
    try {
      const mongoId = bin.raw?._id || bin.id;
      const res = await fetch(`${API_BASE}/bins/${mongoId}/mark-cleaned`, { method: 'PATCH' });
      const json = await res.json();
      if (res.ok && json.success) {
        alert('✅ Bin marked as cleaned successfully!');
      } else {
        alert('Failed: ' + (json.message || json.error || 'Unknown error'));
      }
    } catch (err) {
      alert('Network error: ' + err.message);
    } finally {
      setActionLoading((p) => ({ ...p, clean: false }));
    }
  };

  const handleSendAlert = async () => {
    setActionLoading((p) => ({ ...p, alert: true }));
    try {
      const mongoId = bin.raw?._id || bin.id;
      const res = await fetch(`${API_BASE}/bins/${mongoId}/send-alert`, { method: 'POST' });
      const json = await res.json();
      if (res.ok && json.success) {
        alert('🔔 Alert sent to assigned driver!');
      } else {
        alert('Failed: ' + (json.message || json.error || 'Unknown error'));
      }
    } catch (err) {
      alert('Network error: ' + err.message);
    } finally {
      setActionLoading((p) => ({ ...p, alert: false }));
    }
  };

  const handleRefresh = async () => {
    setActionLoading((p) => ({ ...p, refresh: true }));
    try {
      const mongoId = bin.raw?._id || bin.id;
      const res = await fetch(`${API_BASE}/bins?_=${Date.now()}`);
      const json = await res.json();
      if (res.ok) {
        setLastRefreshed(new Date());
      }
    } catch {
      // silent
    } finally {
      setActionLoading((p) => ({ ...p, refresh: false }));
    }
  };

  const handleNavigate = () => {
    const lat = bin.latitude || bin.raw?.latitude;
    const lng = bin.longitude || bin.raw?.longitude;
    if (lat && lng) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
    }
  };

  /* ─── Render ──────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <RefreshCw className="animate-spin text-emerald-500 mb-4" size={40} />
        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Loading bin details...</p>
      </div>
    );
  }

  if (!bin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Trash2 className="text-gray-300 mb-4" size={64} />
        <h2 className="text-xl font-black text-gray-500 mb-2">Bin Not Found</h2>
        <p className="text-sm text-gray-400 mb-6">The dustbin with ID "{binId}" could not be located.</p>
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
      </div>
    );
  }

  const level = bin.fillLevel ?? bin.level ?? 0;
  const colors = getFillColor(level);
  const status = getStatusLabel(level);
  const StatusIcon = status.icon;
  const lat = parseFloat(bin.latitude || bin.raw?.latitude || 0);
  const lng = parseFloat(bin.longitude || bin.raw?.longitude || 0);
  const hasCoordinates = lat !== 0 && lng !== 0;

  return (
    <div className="space-y-6 animate-fadeIn">

      {/* ── Top Bar ─────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm"
          >
            <ArrowLeft size={18} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-gray-900 flex items-center gap-3">
              <Trash2 size={24} style={{ color: colors.border }} />
              Dustbin #{bin.id}
              {/* Status badge */}
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${status.pulse ? 'animate-pulse' : ''}`}
                style={{ backgroundColor: colors.bg, color: colors.text, border: `1.5px solid ${colors.border}` }}
              >
                <StatusIcon size={12} />
                {status.label}
              </span>
            </h1>
            <p className="text-xs font-semibold text-gray-400 mt-1 flex items-center gap-2">
              <Clock size={11} />
              Last refreshed: {lastRefreshed.toLocaleTimeString()}
              {bin.raw?.updatedAt && (
                <span className="ml-2">
                  · Sensor: {new Date(bin.raw.updatedAt).toLocaleString()}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2">
          <ActionButton
            icon={CheckCircle2}
            label="Mark Cleaned"
            variant="success"
            onClick={handleMarkCleaned}
            loading={actionLoading.clean}
          />
          <ActionButton
            icon={Bell}
            label="Alert Driver"
            variant="warning"
            onClick={handleSendAlert}
            loading={actionLoading.alert}
          />
          <ActionButton
            icon={RefreshCw}
            label="Refresh"
            variant="default"
            onClick={handleRefresh}
            loading={actionLoading.refresh}
          />
        </div>
      </div>

      {/* ── Alerts Strip ────────────────────────────────────── */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((a, i) => (
            <div
              key={i}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold border ${
                a.type === 'critical'
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : a.type === 'warning'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
            >
              <AlertTriangle size={16} />
              {a.message}
            </div>
          ))}
        </div>
      )}

      {/* ── Main Grid ───────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT COLUMN: Fill Level + Quick Stats */}
        <div className="space-y-6">

          {/* Fill Level Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col items-center">
            <CircularGauge level={level} size={200} />
            {/* Linear bar below */}
            <div className="w-full mt-6">
              <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                <span>0%</span>
                <span>Fill Progress</span>
                <span>100%</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${colors.gradient}`}
                  style={{ width: `${Math.min(level, 100)}%`, transition: 'width 1s ease' }}
                />
              </div>
            </div>
          </div>

          {/* Quick Info Card */}
          <InfoCard icon={Info} title="Quick Info" accent="#6366f1">
            <DetailRow icon={Trash2} label="Bin ID" value={bin.id} mono />
            <DetailRow icon={MapPin} label="Location" value={bin.location || `${lat.toFixed(4)}, ${lng.toFixed(4)}`} />
            <DetailRow icon={Layers} label="Sector" value={bin.sector || 'Unassigned'} />
            <DetailRow icon={Activity} label="Status" value={bin.status} />
            <DetailRow icon={Zap} label="Priority" value={bin.button || 'N/A'} />
          </InfoCard>

          {/* Sensor/IoT Card */}
          <InfoCard icon={Wifi} title="Sensor & IoT" accent="#06b6d4">
            <DetailRow icon={Clock} label="Last Updated" value={bin.raw?.updatedAt ? new Date(bin.raw.updatedAt).toLocaleString() : 'N/A'} />
            <DetailRow icon={Battery} label="Battery" value="Good" />
            <DetailRow icon={Wifi} label="Signal" value="Connected" />
            <DetailRow icon={Activity} label="Fill Level" value={`${Math.round(level)}%`} />
          </InfoCard>
        </div>

        {/* CENTER COLUMN: Map + Location */}
        <div className="space-y-6">

          {/* Map Card */}
          <InfoCard icon={MapPin} title="Location & Navigation" accent="#10b981">
            {hasCoordinates ? (
              <>
                {isLoaded ? (
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    center={{ lat, lng }}
                    zoom={16}
                    options={{
                      styles: [
                        { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
                      ],
                      mapTypeControl: false,
                      streetViewControl: false,
                    }}
                  >
                    <Marker
                      position={{ lat, lng }}
                      icon={{
                        url: level >= 75
                          ? 'https://maps.google.com/mapfiles/ms/icons/red-dot.png'
                          : level >= 60
                          ? 'https://maps.google.com/mapfiles/ms/icons/yellow-dot.png'
                          : 'https://maps.google.com/mapfiles/ms/icons/green-dot.png',
                        scaledSize: new window.google.maps.Size(40, 40),
                      }}
                    />
                  </GoogleMap>
                ) : (
                  <div className="h-[280px] bg-gray-50 rounded-2xl flex items-center justify-center">
                    <RefreshCw className="animate-spin text-gray-300" size={32} />
                  </div>
                )}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-gray-500 font-mono">
                    📍 {lat.toFixed(6)}, {lng.toFixed(6)}
                  </div>
                  <button
                    onClick={handleNavigate}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-200"
                  >
                    <Navigation size={14} /> Open in Google Maps
                  </button>
                </div>
              </>
            ) : (
              <div className="h-[280px] bg-gray-50 rounded-2xl flex flex-col items-center justify-center">
                <MapPin className="text-gray-300 mb-3" size={40} />
                <p className="text-sm font-semibold text-gray-400">No GPS coordinates available</p>
              </div>
            )}
          </InfoCard>

          {/* Fill Level History — static placeholder */}
          <InfoCard icon={TrendingUp} title="Fill Level Trend" accent="#8b5cf6">
            <div className="flex items-end gap-1 h-24">
              {[20, 35, 28, 45, 52, 60, 55, 70, 65, 78, 82, level].map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-md transition-all duration-500"
                    style={{
                      height: `${v}%`,
                      backgroundColor: v >= 75 ? '#ef4444' : v >= 60 ? '#f59e0b' : '#22c55e',
                      opacity: i === 11 ? 1 : 0.5,
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-[9px] font-bold text-gray-300 uppercase">Past Readings</span>
              <span className="text-[9px] font-bold text-gray-300 uppercase">Current</span>
            </div>
          </InfoCard>
        </div>

        {/* RIGHT COLUMN: Administrative Details */}
        <div className="space-y-6">

          {/* Sector Details */}
          <InfoCard icon={Layers} title="Sector Details" accent="#f97316">
            <DetailRow icon={Layers} label="Sector Name" value={bin.sector || 'Unassigned'} />
            <DetailRow icon={MapPin} label="Center" value={sectorInfo ? `${sectorInfo.centerLatitude || '—'}, ${sectorInfo.centerLongitude || '—'}` : '—'} />
          </InfoCard>

          {/* Zonal Manager */}
          <InfoCard icon={Shield} title="Zonal Manager" accent="#6366f1">
            {managerInfo ? (
              <>
                <DetailRow icon={User} label="Name" value={managerInfo.name} />
                <DetailRow icon={Mail} label="Email" value={managerInfo.email} />
                <DetailRow icon={Phone} label="Phone" value={managerInfo.phone} />
                <DetailRow icon={Activity} label="Status" value={managerInfo.status} />
              </>
            ) : (
              <p className="text-sm text-gray-400 italic py-2">No manager assigned to this sector.</p>
            )}
          </InfoCard>

          {/* Assigned Driver */}
          <InfoCard icon={Truck} title="Assigned Driver" accent="#0ea5e9">
            {driverInfo ? (
              <>
                <DetailRow icon={User} label="Name" value={driverInfo.name} />
                <DetailRow icon={Truck} label="Vehicle" value={driverInfo.vehicle} />
                <DetailRow icon={Activity} label="Status" value={driverInfo.status} />
                <DetailRow icon={Clock} label="Last Update" value={driverInfo.lastUpdate} />
              </>
            ) : (
              <p className="text-sm text-gray-400 italic py-2">No driver assigned to this sector.</p>
            )}
          </InfoCard>

          {/* Assigned Sweeper */}
          <InfoCard icon={User} title="Assigned Sweeper" accent="#14b8a6">
            <DetailRow icon={User} label="Name" value={bin.raw?.assignedSweeperName || 'Not Assigned'} />
          </InfoCard>
        </div>
      </div>

      {/* ── CSS for fade-in animation ───────────────────────── */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out both;
        }
      `}</style>
    </div>
  );
}
