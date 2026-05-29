/**
 * data.js
 * Central file containing sample data for all major entities (Bins, Drivers, Sweepers)
 * This data is used by components for initial development before connecting to Firestore.
 */

// 1. Bin Data (Bin Dashboard ke liye)
export const binsData = [
    // Bin ID, Location, Fill Level, Sector, Status, Color (for quick UI view), Action Button Text
    { id: '01', location: 'Bus Stop', level: 100, sector: 'Sec 1', status: 'FULL!', color: '#c0392b', button: 'EMERGENCY DISPATCH' },
    { id: '04', location: 'Main Market', level: 85, sector: 'Sec 2', status: 'High Alert', color: '#d35400', button: 'DISPATCH SOON' },
    { id: '10', location: 'Park View', level: 65, sector: 'Sec 3', status: 'Monitoring', color: '#f39c12', button: 'SCHEDULE FOR TOMORROW' },
    { id: '15', location: 'Residential', level: 20, sector: 'Sec 1', status: 'Empty', color: '#2ecc71', button: 'NO ACTION NEEDED' },
    { id: '18', location: 'Mall Gate', level: 99, sector: 'Sec 1', status: 'FULL!', color: '#c0392b', button: 'EMERGENCY DISPATCH' },
    { id: '22', location: 'Office Tower', level: 80, sector: 'Sec 2', status: 'High Alert', color: '#d35400', button: 'DISPATCH SOON' },
    { id: '25', location: 'Old Town', level: 55, sector: 'Sec 3', status: 'Monitoring', color: '#f39c12', button: 'SCHEDULE FOR TOMORROW' },
    { id: '30', location: 'Library', level: 30, sector: 'Sec 1', status: 'Empty', color: '#2ecc71', button: 'NO ACTION NEEDED' },
    { id: '31', location: 'Library', level: 30, sector: 'Sec 2', status: 'Empty', color: '#2ecc71', button: 'NO ACTION NEEDED' },
    
];

export const driversData = [
    { id: 'D-001', name: 'Zeeshan Ali', vehicle: 'Truck #12', route: 'R-S1-A (North)', status: 'On Route', lastUpdate: '1 min ago', phone: '0300-1234567', email: 'zeeshan@binbuzz.com' },
    { id: 'D-002', name: 'Imran Khan', vehicle: 'Van #05', route: 'Sec 1', status: 'Off Duty', lastUpdate: '8 hours ago', phone: '0301-2345678', email: 'imran@binbuzz.com' },
    { id: 'D-003', name: 'Farah Shahid', vehicle: 'Truck #08', route: 'R-S2-B (Central)', status: 'On Route', lastUpdate: '5 min ago', phone: '0302-3456789', email: 'farah@binbuzz.com' },
    { id: 'D-004', name: 'Tariq Mehmood', vehicle: 'Truck #15', route: 'R-S3-C (South)', status: 'On Break', lastUpdate: '15 min ago', phone: '0303-4567890', email: 'tariq@binbuzz.com' },
    { id: 'D-005', name: 'Hina Riaz', vehicle: 'Van #02', route: 'N/A', status: 'Off Duty', lastUpdate: 'Yesterday', phone: '0304-5678901', email: 'hina@binbuzz.com' },
];

export const sweepers = [
    { id: 'S-001', name: 'Riaz Mahmood', area: 'Block A', status: 'On Duty', actionBtn: 'View Log', phone: '0300-1111111', email: 'riaz@binbuzz.com' },
    { id: 'S-002', name: 'Usman Ghani', area: 'Sector 2 Market', status: 'Off Duty', actionBtn: 'Assign Route', phone: '0300-2222222', email: 'usman@binbuzz.com' },
    { id: 'S-003', name: 'Faisal Iqbal', area: 'Sec 3', status: 'On Route', actionBtn: 'View Route', phone: '0300-3333333', email: 'faisal@binbuzz.com' },
    { id: 'S-004', name: 'Mariyum Bibi', area: 'Residential Area', status: 'On Duty', actionBtn: 'View Log', phone: '0300-4444444', email: 'mariyum@binbuzz.com' },
    { id: 'S-005', name: 'Javed Alam', area: 'Main Road', status: 'On Duty', actionBtn: 'View Log', phone: '0300-5555555', email: 'javed@binbuzz.com' },
    { id: 'S-006', name: 'Nasreen Bano', area: 'Sec 2', status: 'On Route', actionBtn: 'View Route', phone: '0300-6666666', email: 'nasreen@binbuzz.com' },
    { id: 'S-007', name: 'Ali Raza', area: 'Sec 1', status: 'Off Duty', actionBtn: 'Assign Route', phone: '0300-7777777', email: 'ali@binbuzz.com' },
];
