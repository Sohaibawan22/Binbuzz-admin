import React, { useState, useEffect } from 'react';
import { sweepers as defaultSweepers } from '../../utils/constants';
import { API_BASE } from '../../config/api';

const StatusBadge = ({ status }) => {
  const statusConfig = {
    'On Duty': { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', icon: 'fa-broom' },
    'Off Duty': { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500', icon: 'fa-bed' },
    'On Route': { bg: 'bg-sky-50', text: 'text-sky-700', dot: 'bg-sky-500', icon: 'fa-route' },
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

const SweeperTableRow = ({ sweeper, onViewLog, onDelete }) => {
  const { id, name, area, status, actionBtn, email } = sweeper;
  
  const actionStyle = status === 'Off Duty' 
    ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50' 
    : 'border-blue-200 text-blue-700 hover:bg-blue-50';

  const actionIcon = status === 'Off Duty' ? 'fa-user-check' : 'fa-history';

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
          <span className="text-sm text-gray-700">{area || 'Unassigned'}</span>
        </div>
      </td>
      <td className="py-3.5 px-4">
        <StatusBadge status={status} />
      </td>
      <td className="py-3.5 px-4 flex items-center gap-2">
        <button
          onClick={() => onViewLog(sweeper)}
          className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-200 group-hover:shadow-sm flex items-center gap-1.5 ${actionStyle}`}
        >
          <i className={`fas ${actionIcon}`} />
          {actionBtn || (status === 'Off Duty' ? 'Assign Route' : 'View Log')}
        </button>
        <button
          onClick={() => onDelete(id, name)}
          className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium transition-all duration-200"
          title="Delete Sweeper"
        >
          <i className="fas fa-trash-alt" />
        </button>
      </td>
    </tr>
  );
};

const EmptyState = () => (
  <tr>
    <td colSpan="4" className="py-16">
      <div className="flex flex-col items-center justify-center text-gray-400">
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
          <i className="fas fa-user-slash text-2xl" />
        </div>
        <p className="text-sm font-medium text-gray-600 mb-1">No sweepers found</p>
        <p className="text-xs">Add sweepers to start managing assignments</p>
      </div>
    </td>
  </tr>
);

const LogModal = ({ isOpen, onClose, selectedSweeper, logs, loading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden transform transition-all flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-6 py-4 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <i className="fas fa-broom text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{selectedSweeper?.name}'s Log Portal</h3>
              <p className="text-emerald-100 text-sm">Assigned tasks and work history</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Current Assigned Duty Section */}
          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
              <i className="fas fa-tasks mr-2 text-emerald-500" />
              Current Assigned Duty
            </h4>
            {selectedSweeper?.activeDuty ? (
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-base font-bold text-gray-800">{selectedSweeper.activeDuty.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{selectedSweeper.activeDuty.description}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    selectedSweeper.activeDuty.approvalStatus === 'approved' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                    selectedSweeper.activeDuty.approvalStatus === 'pending' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                    'bg-blue-100 text-blue-700 border border-blue-200'
                  }`}>
                    {selectedSweeper.activeDuty.approvalStatus || selectedSweeper.activeDuty.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Before Photo</p>
                    <div className="aspect-video bg-white rounded-xl border border-gray-100 overflow-hidden shadow-inner flex items-center justify-center">
                      {selectedSweeper.activeDuty.beforePhoto ? (
                        <img src={selectedSweeper.activeDuty.beforePhoto} className="w-full h-full object-cover" alt="Before" />
                      ) : (
                        <div className="text-gray-300 text-xs font-medium">No Photo Uploaded</div>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">After Photo</p>
                    <div className="aspect-video bg-white rounded-xl border border-gray-100 overflow-hidden shadow-inner flex items-center justify-center">
                      {selectedSweeper.activeDuty.afterPhoto ? (
                        <img src={selectedSweeper.activeDuty.afterPhoto} className="w-full h-full object-cover" alt="After" />
                      ) : (
                        <div className="text-gray-300 text-xs font-medium">No Photo Uploaded</div>
                      )}
                    </div>
                  </div>
                </div>

                {selectedSweeper.activeDuty.rejectionReason && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl">
                    <p className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Rejection Reason</p>
                    <p className="text-xs font-semibold text-red-600 mt-1">{selectedSweeper.activeDuty.rejectionReason}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-8 text-center">
                <i className="fas fa-tasks text-gray-200 text-3xl mb-3"></i>
                <p className="text-sm font-medium text-gray-400">No active duty assigned currently.</p>
              </div>
            )}
          </div>

          {/* Historical Logs */}
          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
              <i className="fas fa-history mr-2 text-emerald-500" />
              Historical Attendance Logs
            </h4>
            {loading ? (
              <div className="py-10 text-center">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-emerald-600 border-t-transparent mx-auto mb-4"></div>
                <p className="text-gray-500 text-sm font-medium">Fetching history...</p>
              </div>
            ) : logs.length > 0 ? (
              <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                <table className="min-w-full divide-y divide-gray-100">
                  <thead className="bg-gray-50">
                    <tr className="text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                      <th className="py-2.5 px-4">Date</th>
                      <th className="py-2.5 px-4">Start Time</th>
                      <th className="py-2.5 px-4">End Time</th>
                      <th className="py-2.5 px-4">Hours</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {logs.map((log, idx) => (
                      <tr key={idx} className="text-sm hover:bg-gray-50/50">
                        <td className="py-3 px-4 text-gray-800 font-medium">{log.date}</td>
                        <td className="py-3 px-4 text-gray-600">{new Date(log.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                        <td className="py-3 px-4 text-gray-600">{log.endTime ? new Date(log.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '---'}</td>
                        <td className="py-3 px-4 font-bold text-emerald-600">{log.totalHoursWorked || '0'}h</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center bg-gray-50 border border-gray-100 rounded-xl">
                <i className="fas fa-history text-gray-200 text-4xl mb-3"></i>
                <p className="text-gray-400 text-sm">No duty history found for this sweeper.</p>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-gray-50 px-6 py-4 flex justify-end shrink-0 border-t border-gray-100">
          <button 
            onClick={onClose}
            className="bg-gray-800 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-gray-700 transition active:scale-95 shadow-md text-sm"
          >
            Close Portal
          </button>
        </div>
      </div>
    </div>
  );
};

export default function SweeperTracking({ sweepers }) {
  const [selectedSweeper, setSelectedSweeper] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [localSweepers, setLocalSweepers] = useState(null);

  useEffect(() => {
    setLocalSweepers(sweepers || []);
  }, [sweepers]);

  const sweeperList = localSweepers !== null ? localSweepers : (sweepers || defaultSweepers);

  // Fetch logs via API
  const fetchLogs = async (sweeper) => {
    setSelectedSweeper(sweeper);
    setLoading(true);
    setLogs([]);
    try {
      const res = await fetch(`${API_BASE}/auth/sweeper/${sweeper.id}/duty-history`);
      if (res.ok) {
        const json = await res.json();
        setLogs(json.logs || []);
      }
    } catch (err) {
      console.error('Failed to fetch logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete sweeper "${name}"?`)) return;
    try {
      const response = await fetch(`${API_BASE}/sweepers/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (response.ok && result.success) {
        alert('Sweeper deleted successfully!');
        setLocalSweepers(prev => (prev || []).filter(s => s.id !== id));
      } else {
        alert('Failed to delete sweeper: ' + (result.error || 'Server error'));
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete sweeper.');
    }
  };

  // Filter sweepers based on search and status
  const processedSweepers = sweeperList.filter(sweeper => {
    const fullName = (sweeper.name || '').toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || sweeper.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate statistics
  const stats = {
    total: sweeperList.length,
    onDuty: sweeperList.filter(s => s.status === 'On Duty').length,
    offDuty: sweeperList.filter(s => s.status === 'Off Duty').length,
    onRoute: sweeperList.filter(s => s.status === 'On Route').length,
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <i className="fas fa-broom text-white animate-pulse" />
            </span>
            Sweeper Fleet Management
          </h2>
          <p className="text-gray-500 text-sm mt-1 ml-13">Track shift compliance and task history for sweepers</p>
        </div>

        {/* Quick Stats Cards */}
        <div className="flex gap-3">
          <div className="bg-white rounded-xl px-4 py-3 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 font-medium">Total Sweepers</p>
            <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          </div>
          <div className="bg-emerald-50 rounded-xl px-4 py-3 shadow-sm border border-emerald-100">
            <p className="text-xs text-emerald-600 font-medium">On Duty</p>
            <p className="text-2xl font-bold text-emerald-700">{stats.onDuty}</p>
          </div>
          <div className="bg-sky-50 rounded-xl px-4 py-3 shadow-sm border border-sky-100">
            <p className="text-xs text-sky-600 font-medium">On Route</p>
            <p className="text-2xl font-bold text-sky-700">{stats.onRoute}</p>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search sweepers by name..."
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
          <option value="On Duty">On Duty</option>
          <option value="Off Duty">Off Duty</option>
          <option value="On Route">On Route</option>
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
                  Sweeper
                </th>
                <th className="py-3.5 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  <i className="fas fa-map-marked-alt mr-2 text-gray-400" />
                  Assigned Area
                </th>
                <th className="py-3.5 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  <i className="fas fa-circle mr-2 text-gray-400" />
                  Status
                </th>
                <th className="py-3.5 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  <i className="fas fa-cog mr-2 text-gray-400" />
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {processedSweepers.length > 0 ? (
                processedSweepers.map((sweeper) => (
                  <SweeperTableRow
                    key={sweeper.id}
                    sweeper={sweeper}
                    onViewLog={fetchLogs}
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
        {processedSweepers.length > 0 && (
          <div className="bg-gray-50 px-4 py-3 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Showing <span className="font-semibold text-gray-700">{processedSweepers.length}</span> of{' '}
              <span className="font-semibold text-gray-700">{sweeperList.length}</span> sweepers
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

      {/* Log Portal Modal */}
      <LogModal
        isOpen={selectedSweeper !== null}
        onClose={() => setSelectedSweeper(null)}
        selectedSweeper={selectedSweeper}
        logs={logs}
        loading={loading}
      />
    </div>
  );
}
