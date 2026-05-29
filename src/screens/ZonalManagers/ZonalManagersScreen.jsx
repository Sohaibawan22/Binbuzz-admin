import React from 'react';
import { API_BASE } from '../../config/api';

const ManagerCard = ({ id, name, role, status, email, phone, sector, onManage, onDelete }) => {
  const statusColor = status === 'Active' || status === 'approved' ? '#10b981' : '#e74c3c'; 

  return (
    <div className="bg-white rounded-xl p-6 shadow-xl relative overflow-hidden transition duration-300 ease-in-out hover:transform hover:-translate-y-1 hover:shadow-2xl border border-gray-100">
      <span className="absolute top-4 right-4 py-1 px-2 rounded-md text-xs font-bold text-white uppercase" 
            style={{ backgroundColor: statusColor }}>
        {status}
      </span>
      
      <div className="manager-header-v2">
        <h3 className="text-xl font-bold text-gray-800 mb-0">{name}</h3>
        <span className="text-sm text-gray-500 block mb-3 font-medium">{role}</span>
      </div>
  
      <div className="pt-3 border-t border-dashed border-gray-200">
        <div className="flex justify-between mb-2 text-sm">
          <strong className="text-gray-700 font-semibold">Email:</strong>
          <span className="text-gray-600">{email}</span>
        </div>
        <div className="flex justify-between mb-2 text-sm">
          <strong className="text-gray-700 font-semibold">Phone:</strong>
          <span className="text-gray-600">{phone}</span>
        </div>
        <div className="flex justify-between mb-4 text-sm">
          <strong className="text-gray-700 font-semibold">Sector:</strong>
          <span className="text-gray-800 font-bold">{sector}</span>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={() => onManage(id, name)}
            className="flex-1 bg-[#1e293b] text-white py-2.5 rounded-lg text-xs font-bold transition-all duration-200 hover:bg-slate-800 active:scale-95 shadow-md animate-none"
          >
            View Performance
          </button>
          <button 
            onClick={() => onDelete(id, name)}
            className="px-3.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 active:scale-95 shadow-sm"
            title="Delete Zonal Manager"
          >
            <i className="fas fa-trash-alt" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default function ManagerOverview({ managers }) {
  const [selectedManager, setSelectedManager] = React.useState(null);
  const [performace, setPerformance] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [localManagers, setLocalManagers] = React.useState(null);

  React.useEffect(() => {
    setLocalManagers(managers || []);
  }, [managers]);

  const fetchPerformance = async (id, name) => {
    setSelectedManager({ id, name });
    setLoading(true);
    setPerformance(null);
    try {
      const res = await fetch(`${API_BASE}/auth/performance/${id}`);
      if (res.ok) {
        const json = await res.json();
        setPerformance(json.data);
      }
    } catch (err) {
      console.error('Failed to fetch performance:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete zonal manager "${name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE}/auth/${id}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (res.ok && result.success) {
        alert('Zonal Manager deleted successfully!');
        setLocalManagers(prev => (prev || []).filter(m => m.id !== id));
      } else {
        alert('Failed to delete manager: ' + (result.error || 'Server error'));
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete manager.');
    }
  };

  const defaultManagers = [
    { name: 'Mr. Ahmed Khan', role: 'Sector Manager North', status: 'Active', email: 'ahmed@binbuzz.com', phone: '0300-1234567', sector: 'Sector 1' },
    { name: 'Ms. Sara Ali', role: 'Operations Head', status: 'Active', email: 'sara@binbuzz.com', phone: '0301-2345678', sector: 'Sector 2 & 3' },
    { name: 'Mr. Zeeshan Butt', role: 'Fleet Supervisor', status: 'Busy', email: 'zeeshan@binbuzz.com', phone: '0302-3456789', sector: 'All Routes' },
  ];
  const data = localManagers !== null ? localManagers : (managers && managers.length > 0 ? managers : defaultManagers);

  return (
    <div className="dustbin-grid main-section-content" id="manager-overview-section">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 pb-2 border-b-2 border-gray-200">
        <i className="fas fa-user-tie mr-2 text-emerald-600"></i> 
        Zonal Manager Performance
        <span className="text-base text-gray-500 ml-3 font-normal">(Real-time Analytics)</span>
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((manager, index) => (
          <ManagerCard 
            key={index}
            id={manager.id || manager._id}
            name={manager.name} 
            role={manager.role} 
            status={manager.status} 
            email={manager.email} 
            phone={manager.phone} 
            sector={manager.sector} 
            onManage={fetchPerformance}
            onDelete={handleDeleteClick}
          />
        ))}
      </div>

      {selectedManager && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedManager(null)}></div>
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="bg-slate-900 p-8 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-black tracking-tight">{selectedManager.name}</h3>
                  <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">Performance Report</p>
                </div>
                <button onClick={() => setSelectedManager(null)} className="text-white/50 hover:text-white transition-colors">
                  <i className="fas fa-times text-2xl"></i>
                </button>
              </div>
            </div>

            <div className="p-8">
              {loading ? (
                <div className="py-16 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent mx-auto mb-4"></div>
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Generating Report...</p>
                </div>
              ) : performace ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Sector Cleanliness</p>
                      <h4 className="text-3xl font-black text-emerald-600">{performace.efficiency}%</h4>
                    </div>
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Assigned Resources</p>
                      <div className="flex gap-2 mt-1">
                        <span className="flex items-center gap-1 text-xs font-bold text-slate-700 bg-white px-2 py-1 rounded-md border border-slate-200">
                          <i className="fas fa-truck text-[10px]"></i> {performace.totalDrivers}
                        </span>
                        <span className="flex items-center gap-1 text-xs font-bold text-slate-700 bg-white px-2 py-1 rounded-md border border-slate-200">
                          <i className="fas fa-broom text-[10px]"></i> {performace.totalSweepers}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h5 className="text-xs font-black text-slate-400 uppercase tracking-widest">Bin Status Distribution ({performace.totalBins} Total)</h5>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-slate-600">Clean Bins (&lt;40%)</span>
                          <span className="text-green-600">{performace.cleanBins}</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-green-500 rounded-full" style={{ width: `${(performace.cleanBins / performace.totalBins) * 100}%` }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-slate-600">Pending Collection (&gt;80%)</span>
                          <span className="text-red-600">{performace.fullBins}</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-red-500 rounded-full" style={{ width: `${(performace.fullBins / performace.totalBins) * 100}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-100 flex items-center gap-4">
                    <div className={`h-3 w-3 rounded-full ${performace.efficiency >= 80 ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                    <p className="text-sm font-bold text-slate-600 italic">
                      {performace.efficiency >= 80 
                        ? 'Manager is performing above target. All sectors maintained.' 
                        : 'Alert: Sector cleanliness below target. Action required.'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center">
                  <i className="fas fa-exclamation-triangle text-slate-200 text-6xl mb-4"></i>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No Performance Data Available</p>
                </div>
              )}
            </div>
            
            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <button 
                onClick={() => setSelectedManager(null)}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition shadow-lg active:scale-95"
              >
                Dismiss Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
