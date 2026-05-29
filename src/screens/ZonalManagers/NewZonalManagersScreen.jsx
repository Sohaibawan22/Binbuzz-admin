import React, { useState } from 'react'

export default function NewZonalManagers({ pendingManagers = [], sectors = [], onApprove }) {
  const [sectorInputs, setSectorInputs] = useState({});

  const handleSectorChange = (id, value) => {
    setSectorInputs(prev => ({ ...prev, [id]: value }));
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-8 w-full font-inter">
      <h2 className="text-2xl font-black text-slate-800 mb-6 pb-4 border-b-2 border-slate-100 flex items-center justify-between">
        <div className="flex items-center">
          <i className="fas fa-user-tie mr-3 text-emerald-600"></i>
          New Zonal Manager Registrations
        </div>
        <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full uppercase tracking-widest font-bold">
          {pendingManagers.length} Pending
        </span>
      </h2>

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-slate-50 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
              <th className="py-4 px-6">Manager Details</th>
              <th className="py-4 px-6">Contact Info</th>
              <th className="py-4 px-6">Assign Sector</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pendingManagers.length === 0 ? (
              <tr>
                <td className="py-12 px-6 text-center" colSpan={4}>
                  <div className="flex flex-col items-center justify-center opacity-30">
                    <i className="fas fa-inbox text-5xl mb-4"></i>
                    <p className="text-sm font-bold uppercase tracking-widest">All caught up! No pending approvals.</p>
                  </div>
                </td>
              </tr>
            ) : (
              pendingManagers.map((m) => (
                <tr key={m.id || m.email} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-5 px-6">
                    <div className="flex flex-col">
                      <span className="text-base font-black text-slate-800 leading-tight">{m.name}</span>
                      <span className="text-xs font-bold text-slate-400 mt-0.5">{m.email || 'No email provided'}</span>
                      <span className="text-[10px] font-black text-emerald-600 uppercase mt-2 tracking-tighter bg-emerald-50 w-fit px-2 py-0.5 rounded">ID: {m.id}</span>
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                        <i className="fas fa-phone text-[10px] text-slate-400"></i>
                        {m.phone || 'N/A'}
                      </span>
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <div className="flex flex-col gap-1 min-w-[200px]">
                      <select
                        className="bg-white border-2 border-slate-100 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-emerald-500 transition-colors"
                        value={sectorInputs[m.id] || m.sector || ''}
                        onChange={(e) => handleSectorChange(m.id, e.target.value)}
                      >
                        <option value="">Choose Sector...</option>
                        {sectors.map(sec => (
                          <option key={sec.id || sec.name} value={sec.name}>
                            {sec.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="py-5 px-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        className="h-10 px-6 rounded-xl text-white text-[10px] font-black uppercase tracking-widest transition-all bg-green-500 hover:bg-green-600 shadow-lg shadow-green-100 disabled:opacity-50 flex items-center gap-2"
                        onClick={() => onApprove?.(m.id, sectorInputs[m.id] || m.sector)}
                      >
                        <i className="fas fa-check"></i>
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
