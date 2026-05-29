import React from 'react';
import { NavLink } from 'react-router-dom';


const getLinkClass = ({ isActive }) => {
  
  const baseClasses = "flex items-center p-3 rounded-xl transition-colors duration-200";
  

  const activeClasses = isActive 
    ? "bg-white text-[#0b1f1a] font-black shadow-md" 
    : "hover:bg-white/10 text-gray-200";    

  return `${baseClasses} ${activeClasses}`;
};

export default function AdminSidebar() {
  return (
    <aside className="w-64 flex-shrink-0 bg-[#015f41] text-white p-5 rounded-[2rem] shadow-2xl min-h-screen border border-white/10">
      <div className="mb-6 pb-3 border-b border-white/10">
        <h2 className="text-xl font-black text-white">
          <i className="fas fa-cogs mr-2"></i> 
          Admin Control
        </h2>
      </div>
      <nav>
        <ul className="space-y-1">
          
         
          <li>
            <NavLink 
              to="/" 
              className={getLinkClass} 
              end 
            >
              <i className="fas fa-exclamation-triangle mr-3"></i> 
              <span>Bin Status</span>
            </NavLink>
          </li>
          
         
          <li>
            <NavLink 
              to="/manger" 
              className={getLinkClass}
            >
              <i className="fas fa-user-tie mr-3"></i> 
              <span>Manager/Staff Overview</span>
            </NavLink>
          </li>
          
         
          <li>
            <NavLink 
              to="/map-section" 
              className={getLinkClass}
            >
              <i className="fas fa-globe mr-3"></i> 
              <span>Map View</span>
            </NavLink>
          </li>
          
          
          <li>
            <NavLink 
              to="/sectors" 
              className={getLinkClass}
            >
              <i className="fas fa-layer-group mr-3"></i> 
              <span>Sectors</span>
            </NavLink>
          </li>
          
          
          <li className="pt-3 text-xs font-black tracking-widest text-gray-400"> HIERARCHY & PERSONNEL </li>
          
         
          <li>
            <NavLink 
              to="/driver" 
              className={getLinkClass}
            >
              <i className="fas fa-truck-moving mr-3"></i> 
              <span>Driver Route Management</span>
            </NavLink>
          </li>
          
          
          <li>
            <NavLink 
              to="/sweeper" 
              className={getLinkClass}
            >
              <i className="fas fa-broom mr-3"></i> 
              <span>Sweepers</span>
            </NavLink>
          </li>

         
          <li>
            <NavLink 
              to="/new-drivers" 
              className={getLinkClass}
            >
              <i className="fas fa-user-plus mr-3"></i> 
              <span>New Drivers</span>
            </NavLink>
          </li>

         
          <li>
            <NavLink 
              to="/new-sweepers" 
              className={getLinkClass}
            >
              <i className="fas fa-user-plus mr-3"></i> 
              <span>New Sweepers</span>
            </NavLink>
          </li>

          <li>
            <NavLink 
              to="/new-managers" 
              className={getLinkClass}
            >
              <i className="fas fa-user-plus mr-3"></i> 
              <span>New Zonal Managers</span>
            </NavLink>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
