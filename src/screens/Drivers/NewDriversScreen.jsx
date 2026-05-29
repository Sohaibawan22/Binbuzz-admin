import React from 'react'

export default function NewDrivers({ pendingDrivers = [], onApprove }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-8 w-full font-inter">
      <h2 className="text-2xl font-black text-slate-800 mb-6 pb-4 border-b-2 border-slate-100 flex items-center justify-between">
        <div className="flex items-center">
          <i className="fas fa-user-plus mr-3 text-emerald-600"></i>
          New Driver Registrations
        </div>
        <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full uppercase tracking-widest font-bold">
          {pendingDrivers.length} Pending
        </span>
      </h2>

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-slate-50 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
              <th className="py-4 px-6">Driver Details</th>
              <th className="py-4 px-6">Vehicle</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pendingDrivers.length === 0 ? (
              <tr>
                <td className="py-12 px-6 text-center" colSpan={3}>
                  <div className="flex flex-col items-center justify-center opacity-30">
                    <i className="fas fa-inbox text-5xl mb-4"></i>
                    <p className="text-sm font-bold uppercase tracking-widest">All caught up! No pending approvals.</p>
                  </div>
                </td>
              </tr>
            ) : (
              pendingDrivers.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-5 px-6">
                    <div className="flex flex-col">
                      <span className="text-base font-black text-slate-800 leading-tight">{d.name}</span>
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                      <i className="fas fa-truck text-[11px] mr-1.5 text-slate-400"></i>
                      {d.vehicle || 'Not Assigned'}
                    </span>
                  </td>
                  <td className="py-5 px-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        className="h-10 px-6 rounded-xl text-white text-[10px] font-black uppercase tracking-widest transition-all bg-green-500 hover:bg-green-600 shadow-lg shadow-green-100 disabled:opacity-50 flex items-center gap-2"
                        onClick={() => onApprove?.(d.id)}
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
