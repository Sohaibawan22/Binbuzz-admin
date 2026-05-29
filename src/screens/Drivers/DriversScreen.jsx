import React, { useState } from 'react';
import { driversData, binsData } from '../../utils/constants';
import { API_BASE } from '../../config/api';

const StatusBadge = ({ status }) => {
  const statusConfig = {
    'On Route': { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', icon: 'fa-route' },
    'Off Duty': { bg: 'bg-slate-50', text: 'text-slate-700', dot: 'bg-slate-400', icon: 'fa-bed' },
    'On Break': { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500', icon: 'fa-coffee' },
  };

  const config = statusConfig[status] || statusConfig['Off Duty'];

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      <i className={`fas ${config.icon} text-xs`} />
      {status}
    </span>
  );
};

const DriverTableRow = ({ id, name, route, status, lastUpdate, onManage, onDelete, email }) => {
  const actionConfig = {
    'On Route': { text: 'Manage Route', style: 'border-emerald-200 text-emerald-700 hover:bg-emerald-50' },
    'Off Duty': { text: 'Assign Route', style: 'border-emerald-200 text-emerald-700 hover:bg-emerald-50' },
    'On Break': { text: 'Manage Route', style: 'border-amber-200 text-amber-700 hover:bg-amber-50' },
  };

  const action = actionConfig[status] || actionConfig['Off Duty'];

  return (
    <tr className="border-b border-gray-50 hover:bg-gray-50/50 transition-all duration-200 group">
      <td className="py-3.5 px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
            {name.split(' ').map(n => n[0]).join('').toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-gray-800 text-sm">{name}</p>
          </div>
        </div>
      </td>
      <td className="py-3.5 px-4">
        <div className="flex items-center gap-2">
          <i className="fas fa-map-marker-alt text-gray-400 text-xs" />
          <span className="text-sm text-gray-700">{route || 'Unassigned'}</span>
        </div>
      </td>
      <td className="py-3.5 px-4">
        <StatusBadge status={status} />
      </td>
      <td className="py-3.5 px-4">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <i className="fas fa-clock text-gray-400 text-xs" />
          {lastUpdate}
        </div>
      </td>
      <td className="py-3.5 px-4 flex items-center gap-2">
        <button
          onClick={() => onManage({ id, name, currentRoute: route })}
          className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-200 group-hover:shadow-sm ${action.style}`}
        >
          <i className="fas fa-edit mr-1.5" />
          {action.text}
        </button>
        <button
          onClick={() => onDelete(id, name)}
          className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium transition-all duration-200"
          title="Delete Driver"
        >
          <i className="fas fa-trash-alt" />
        </button>
      </td>
    </tr>
  );
};

const EmptyState = () => (
  <tr>
    <td colSpan="5" className="py-16">
      <div className="flex flex-col items-center justify-center text-gray-400">
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
          <i className="fas fa-user-slash text-2xl" />
        </div>
        <p className="text-sm font-medium text-gray-600 mb-1">No drivers found</p>
        <p className="text-xs">Add drivers to start managing routes</p>
      </div>
    </td>
  </tr>
);

const LoadingSpinner = () => (
  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

const RouteModal = ({ isOpen, onClose, selectedDriver, selectedRoute, setSelectedRoute, availableSectors, onAssign, loading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <i className="fas fa-route text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Assign Route</h3>
              <p className="text-emerald-100 text-sm">for {selectedDriver?.name}</p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <i className="fas fa-map-pin mr-2 text-emerald-500" />
                Select Destination Sector
              </label>
              <select
                value={selectedRoute}
                onChange={(e) => setSelectedRoute(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm outline-none"
              >
                <option value="">Choose a sector...</option>
                {availableSectors.map((sector, index) => (
                  <option key={index} value={sector}>{sector}</option>
                ))}
              </select>
            </div>

            {selectedRoute && (
              <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                <div className="flex items-start gap-3">
                  <i className="fas fa-info-circle text-emerald-500 mt-0.5" />
                  <div className="text-sm text-emerald-800">
                    <p className="font-medium mb-1">Route Assignment Summary</p>
                    <p className="text-emerald-600">
                      Assigning <span className="font-semibold">{selectedDriver?.name}</span> to{' '}
                      <span className="font-semibold">{selectedRoute}</span> sector
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-xl transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onAssign}
            disabled={loading || !selectedRoute}
            className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white text-sm font-medium rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/30 flex items-center gap-2"
          >
            {loading ? (
              <>
                <LoadingSpinner />
                Assigning...
              </>
            ) : (
              <>
                <i className="fas fa-check-circle" />
                Confirm Assignment
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default function DriverRouteManagement({ drivers, setDrivers, sectors, onAssignDriverToSector }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const availableSectors = sectors && sectors.length > 0
    ? sectors.map(s => s.name)
    : [...new Set(binsData.map(bin => bin.sector))];

  const handleManageClick = (driver) => {
    setSelectedDriver(driver);
    setSelectedRoute(driver.currentRoute || '');
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete driver "${name}"?`)) return;
    try {
      const response = await fetch(`${API_BASE}/drivers/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (response.ok && result.success) {
        alert('Driver deleted successfully!');
        if (setDrivers) {
          setDrivers(prev => prev.filter(d => d.id !== id));
        }
      } else {
        alert('Failed to delete driver: ' + (result.error || 'Server error'));
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete driver.');
    }
  };

  const handleAssignSector = async () => {
    if (!selectedDriver) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/drivers/${selectedDriver.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ currentRoute: selectedRoute }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        if (setDrivers) {
          setDrivers(prevDrivers => prevDrivers.map(d =>
            (d.driverId === selectedDriver.id || d.id === selectedDriver.id)
              ? { ...d, currentRoute: selectedRoute, route: selectedRoute }
              : d
          ));
        }
        if (onAssignDriverToSector) {
          onAssignDriverToSector({ driverId: selectedDriver.id, sectorName: selectedRoute });
        }
        setIsModalOpen(false);
      } else {
        console.error('Failed to update route:', result.error);
        if (setDrivers) {
          setDrivers(prevDrivers => prevDrivers.map(d =>
            (d.driverId === selectedDriver.id || d.id === selectedDriver.id)
              ? { ...d, currentRoute: selectedRoute, route: selectedRoute }
              : d
          ));
        }
        if (onAssignDriverToSector) {
          onAssignDriverToSector({ driverId: selectedDriver.id, sectorName: selectedRoute });
        }
        setIsModalOpen(false);
      }
    } catch (error) {
      console.error('Error updating route:', error);
      if (setDrivers) {
        setDrivers(prevDrivers => prevDrivers.map(d =>
          (d.driverId === selectedDriver.id || d.id === selectedDriver.id)
            ? { ...d, currentRoute: selectedRoute, route: selectedRoute }
            : d
        ));
      }
      if (onAssignDriverToSector) {
        onAssignDriverToSector({ driverId: selectedDriver.id, sectorName: selectedRoute });
      }
      setIsModalOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const driverList = drivers || driversData;

  // Robust status helper to handle mapped, raw API, and sample drivers
  const getDriverStatus = (d) => {
    if (!d) return 'Off Duty';
    const status = d.status || '';
    if (status === 'active' || status === 'Pending') {
      return d.isOnDuty ? 'On Route' : 'Off Duty';
    }
    // Fallback if status is already mapped or is from sample data
    return status || (d.isOnDuty ? 'On Route' : 'Off Duty');
  };

  // Filter and process drivers
  const processedDrivers = driverList
    .filter(driver => {
      const fullName = (driver.name || `${driver.firstName} ${driver.lastName}`).toLowerCase();
      const matchesSearch = fullName.includes(searchTerm.toLowerCase());
      const driverStatus = getDriverStatus(driver);
      const matchesStatus = statusFilter === 'all' || driverStatus === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .map(driver => ({
      id: driver.driverId || driver.id,
      name: driver.name || `${driver.firstName} ${driver.lastName}`,
      route: driver.route || driver.currentRoute,
      status: getDriverStatus(driver),
      lastUpdate: driver.lastUpdate || 'Just now',
    }));

  // Calculate stats
  const stats = {
    total: driverList.length,
    onRoute: driverList.filter(d => getDriverStatus(d) === 'On Route').length,
    offDuty: driverList.filter(d => getDriverStatus(d) === 'Off Duty').length,
    onBreak: driverList.filter(d => getDriverStatus(d) === 'On Break').length,
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <i className="fas fa-truck text-white" />
            </span>
            Fleet Route Management
          </h2>
          <p className="text-gray-500 text-sm mt-1 ml-13">Assign and manage driver routes across sectors</p>
        </div>

        {/* Quick Stats Cards */}
        <div className="flex gap-3">
          <div className="bg-white rounded-xl px-4 py-3 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 font-medium">Total Drivers</p>
            <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          </div>
          <div className="bg-emerald-50 rounded-xl px-4 py-3 shadow-sm border border-emerald-100">
            <p className="text-xs text-emerald-600 font-medium">On Route</p>
            <p className="text-2xl font-bold text-emerald-700">{stats.onRoute}</p>
          </div>
          <div className="bg-slate-50 rounded-xl px-4 py-3 shadow-sm border border-slate-100">
            <p className="text-xs text-slate-600 font-medium">Off Duty</p>
            <p className="text-2xl font-bold text-slate-700">{stats.offDuty}</p>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search drivers by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm outline-none cursor-pointer"
        >
          <option value="all">All Status</option>
          <option value="On Route">On Route</option>
          <option value="Off Duty">Off Duty</option>
          <option value="On Break">On Break</option>
        </select>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50 to-gray-100">
                <th className="py-3.5 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  <i className="fas fa-user mr-2 text-gray-400" />
                  Driver
                </th>
                <th className="py-3.5 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  <i className="fas fa-map-marked-alt mr-2 text-gray-400" />
                  Current Route
                </th>
                <th className="py-3.5 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  <i className="fas fa-circle mr-2 text-gray-400" />
                  Status
                </th>
                <th className="py-3.5 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  <i className="fas fa-satellite-dish mr-2 text-gray-400" />
                  Last Update
                </th>
                <th className="py-3.5 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  <i className="fas fa-cog mr-2 text-gray-400" />
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {processedDrivers.length > 0 ? (
                processedDrivers.map((driver) => (
                  <DriverTableRow
                    key={driver.id}
                    {...driver}
                    onManage={handleManageClick}
                    onDelete={handleDeleteClick}
                  />
                ))
              ) : (
                <EmptyState />
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {processedDrivers.length > 0 && (
          <div className="bg-gray-50 px-4 py-3 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Showing <span className="font-semibold text-gray-700">{processedDrivers.length}</span> of{' '}
              <span className="font-semibold text-gray-700">{driverList.length}</span> drivers
            </p>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50" disabled>
                <i className="fas fa-chevron-left mr-1" />
                Previous
              </button>
              <button className="px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
                Next
                <i className="fas fa-chevron-right ml-1" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Route Assignment Modal */}
      <RouteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        selectedDriver={selectedDriver}
        selectedRoute={selectedRoute}
        setSelectedRoute={setSelectedRoute}
        availableSectors={availableSectors}
        onAssign={handleAssignSector}
        loading={loading}
      />
    </div>
  );
}