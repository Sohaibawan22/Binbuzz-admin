import React, { useState, useEffect } from 'react'
import { API_BASE } from '../../config/api';

export default function NewSweepers({ pendingSweepers = [], onApprove }) {
  const [sectors, setSectors] = useState([]);
  const [selectedSectors, setSelectedSectors] = useState({});
  const [approving, setApproving] = useState({});

  // Fetch sweeper sectors for the dropdown
  useEffect(() => {
    const fetchSectors = async () => {
      try {
        const res = await fetch(`${API_BASE}/admin/sweeper-sectors`);
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setSectors(json.data);
        }
      } catch (err) {
        console.error('Failed to fetch sectors:', err);
      }
    };
    fetchSectors();
  }, []);

  const handleApprove = async (sweeper) => {
    const sectorId = selectedSectors[sweeper._id || sweeper.id];
    if (!sectorId) {
      alert('Please select a sector before approving.');
      return;
    }

    setApproving(prev => ({ ...prev, [sweeper._id || sweeper.id]: true }));

    try {
      // Find the sector's zonal manager
      const sector = sectors.find(s => s._id === sectorId);
      const zonalManagerId = sector?.zonalManagerId?._id || sector?.zonalManagerId || null;

      const res = await fetch(`${API_BASE}/admin/approve-sweeper`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sweeperId: sweeper._id || sweeper.id,
          sectorId,
          zonalManagerId,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        alert(`Sweeper "${sweeper.name}" approved and assigned to sector!`);
        // Call parent callback to refresh list
        onApprove?.(sweeper._id || sweeper.id);
      } else {
        alert('Approval failed: ' + (json.message || 'Unknown error'));
      }
    } catch (err) {
      alert('Network error during approval.');
      console.error('Error approving sweeper:', err);
    } finally {
      setApproving(prev => ({ ...prev, [sweeper._id || sweeper.id]: false }));
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-8 w-full font-inter">
      <h2 className="text-2xl font-black text-slate-800 mb-6 pb-4 border-b-2 border-slate-100 flex items-center justify-between">
        <div className="flex items-center">
          <i className="fas fa-id-card-alt mr-3 text-emerald-600"></i>
          New Sweeper Registrations
        </div>
        <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full uppercase tracking-widest">
          {pendingSweepers.length} Pending
        </span>
      </h2>

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-slate-50 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
              <th className="py-4 px-6">Sweeper Details</th>
              <th className="py-4 px-6">Assign Sector</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pendingSweepers.length === 0 ? (
              <tr>
                <td className="py-12 px-6 text-center" colSpan={3}>
                  <div className="flex flex-col items-center justify-center opacity-30">
                    <i className="fas fa-inbox text-5xl mb-4"></i>
                    <p className="text-sm font-bold uppercase tracking-widest">All caught up! No pending approvals.</p>
                  </div>
                </td>
              </tr>
            ) : (
              pendingSweepers.map((s) => (
                <tr key={s._id || s.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-5 px-6">
                    <div className="flex flex-col">
                      <span className="text-base font-black text-slate-800 leading-tight">{s.name}</span>
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <div className="flex flex-col gap-1 min-w-[200px]">
                      <select
                        className="bg-white border-2 border-slate-100 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-emerald-500 transition-colors"
                        value={selectedSectors[s._id || s.id] || ''}
                        onChange={(e) => setSelectedSectors(prev => ({ ...prev, [s._id || s.id]: e.target.value }))}
                      >
                        <option value="">Choose Sector...</option>
                        {sectors.map(sec => (
                          <option key={sec._id} value={sec._id}>
                            {sec.name} ({sec.zonalManagerId?.name || 'No ZM'})
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="py-5 px-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        className="h-10 px-6 rounded-xl text-white text-[10px] font-black uppercase tracking-widest transition-all bg-green-500 hover:bg-green-600 shadow-lg shadow-green-100 disabled:opacity-50 flex items-center gap-2"
                        disabled={approving[s._id || s.id]}
                        onClick={() => handleApprove(s)}
                      >
                        {approving[s._id || s.id] ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-check"></i>}
                        Approve
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
