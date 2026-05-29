import React, { useState, useEffect } from "react";
import Dustbins from "../../components/cards/DustBins";

const FILL_RANGES = {
    'All': [0, 101],
    'Critical': [100, 101],
    'High': [75, 100],
    'Monitor': [60, 75],
    'Low': [0, 30]
};

export default function BinStatus({ bins, sectors }) {
  const [activeSector, setActiveSector] = useState('All'); 
  const [activeFillFilter, setActiveFillFilter] = useState('All'); 
  const [filteredBins, setFilteredBins] = useState(bins || []); 
  const sectorNames = Array.from(new Set(
    (sectors || []).map((s) => s.name)
  ));

  useEffect(() => {
    const source = Array.isArray(bins) ? bins : [];
    let tempBins = source;

    
    if (activeSector !== 'All') {
      tempBins = tempBins.filter(bin => bin.sector === activeSector);
    }

    
    if (activeFillFilter !== 'All') {
        const [min, max] = FILL_RANGES[activeFillFilter];
        
        if (activeFillFilter === 'Critical') {
            tempBins = tempBins.filter(bin => (bin.level || bin.fillLevel) === 100);
        } else if (activeFillFilter === 'Low') {
            tempBins = tempBins.filter(bin => (bin.level || bin.fillLevel) < 30);
        } else {
            const val = bin => (bin.level || bin.fillLevel);
            tempBins = tempBins.filter(bin => val(bin) >= min && val(bin) < max);
        }
    }
    
    setFilteredBins(tempBins);

  }, [activeSector, activeFillFilter, bins]);

  const getButtonClass = (type, value) => {
    const baseClass = "py-2 px-4 text-sm font-medium whitespace-nowrap rounded-md transition-colors duration-200 border";
    
    const isActive = (type === 'sector' && activeSector === value) || 
                     (type === 'fill' && activeFillFilter === value);
    
    if (isActive) {
      return `${baseClass} bg-[#059669] text-white border-[#059669] active-filter shadow-sm`;
    } else {
      return `${baseClass} text-gray-700 border-gray-300 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200`;
    }
  };


  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-8">
      
      <h2 className="text-xl font-semibold text-gray-800 pb-2 border-b-2 border-gray-200 mb-6">
        <i className="fas fa-exclamation-triangle mr-2 text-red-500"></i>
        Bin Status & Live Alerts
      </h2>
      
     
      <div
        className="flex flex-wrap gap-2 mb-4 p-3 bg-emerald-50/50 border border-emerald-100 rounded-lg overflow-x-auto"
        id="sector-filters"
      >
        <button
          className={getButtonClass('sector', 'All')}
          onClick={() => setActiveSector('All')}
        >
          Show All ({(bins || []).length} Bins)
        </button>
        {sectorNames.map((sec) => (
          <button
            key={sec}
            className={getButtonClass('sector', sec)}
            onClick={() => setActiveSector(sec)}
          >
            {sec} ({(bins || []).filter(b => b.sector === sec).length} Bins)
          </button>
        ))}
      </div>

 
      <div
        className="flex flex-wrap gap-2 p-3 bg-gray-50 border border-gray-200 rounded-lg overflow-x-auto"
        id="fill-level-filters"
      >
        <button
          className={getButtonClass('fill', 'All')}
          onClick={() => setActiveFillFilter('All')}
        >
          Mixed Status
        </button>
        <button
          className={getButtonClass('fill', 'Critical')}
          onClick={() => setActiveFillFilter('Critical')}
        >
          100% Fill (Critical)
        </button>
        <button
          className={getButtonClass('fill', 'High')}
          onClick={() => setActiveFillFilter('High')}
        >
          Fill ≥ 75%  (High Alert)
        </button>
        <button
          className={getButtonClass('fill', 'Monitor')}
          onClick={() => setActiveFillFilter('Monitor')}
        >
          Fill ≥ 60%  (Monitor)
        </button>
        <button
          className={getButtonClass('fill', 'Low')}
          onClick={() => setActiveFillFilter('Low')}
        >
          &lt; 30% (Clean)
        </button>
      </div>

      <h3
        className="mt-5 text-lg text-[#059669] font-semibold"
        id="current-view-title"
      >
        <Dustbins bins={filteredBins} />
      </h3>
    </div>
  );
}
