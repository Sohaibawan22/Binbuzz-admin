import React from "react";
import { useNavigate } from "react-router-dom";
import { ExternalLink } from "lucide-react";

const DustbinCard = ({
  binId,
  location,
  fillLevel,
  sector,
  statusText,
  statusColor,
  buttonText,
  onClick,
}) => {
  const progressWidth = `${fillLevel}%`;

  return (
    <div
      className="bg-white rounded-xl overflow-hidden shadow-lg border-2 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
      style={{ borderColor: statusColor }}
      onClick={onClick}
    >
      <div
        className="p-3 text-white flex justify-between items-center font-semibold text-sm"
        style={{ backgroundColor: statusColor }}
      >
        <h3>
          Bin #{binId} ({location})
        </h3>
        <div className="flex items-center gap-2">
          <span>{statusText}</span>
          <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
        </div>
      </div>
      <div className="p-3">
        <div className="flex justify-between mb-2 pb-1 border-b border-dashed border-gray-200 text-sm">
          <span className="text-gray-600">Fill Level:</span>
          <span className="font-medium" style={{ color: statusColor }}>
            {fillLevel}%
          </span>
        </div>
        <div className="flex justify-between mb-2 text-sm">
          <span className="text-gray-600">Sector:</span>
          <span className="font-medium">{sector}</span>
        </div>

       
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden my-2">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: progressWidth, backgroundColor: statusColor }}
          ></div>
        </div>

        {/* View Details hint */}
        <div className="mt-3 text-center">
          <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest group-hover:text-blue-400 transition-colors duration-200">
            Click to view details →
          </span>
        </div>
      </div>
    </div>
  );
};


export default function Dustbins({ bins }) {
  const navigate = useNavigate();

  return (
    
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      
        {bins.map((bin) => (
          <DustbinCard
            key={bin.id}
            binId={bin.id}
            location={bin.location}
            fillLevel={bin.fillLevel}
            sector={bin.sector}
            statusText={bin.status}
            statusColor={bin.color}
            buttonText="View Details"
            onClick={() => navigate(`/bin/${encodeURIComponent(bin.id)}`)}
          />
        ))}
      </div>
    </div>
  );
}
