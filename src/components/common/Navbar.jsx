import React, { useEffect, useState } from 'react'
import Alert from '../../screens/Alerts/AlertsScreen'
import { API_BASE } from '../../config/api'

export default function Navbar({ bins = [] }) {
  const [isAlertOpen, setIsAlertOpen] = useState(false)
  const [urgentBins, setUrgentBins] = useState((bins || []).filter((b) => Number(b.level) >= 75))

  useEffect(() => {
    const loadUrgent = async () => {
      const base = API_BASE

      try {
        const r = await fetch(`${base}/bins/urgent/all`)
        if (!r.ok) throw new Error('failed')
        const json = await r.json()
        const arr = json?.data || json || []
        const mapped = arr.map((b) => ({
          id: b.binId || b.number || b._id || '',
          location: b.location || '',
          level: typeof b.level === 'number' ? b.level : 0,
          sector: b.sector || '',
          status: b.status === 'urgent' || (b.level >= 75) ? 'High Alert' : 'Empty',
          color: b.level >= 75 ? '#d35400' : '#2ecc71',
          button: b.level >= 75 ? 'DISPATCH SOON' : 'NO ACTION NEEDED',
        }))
        setUrgentBins(mapped)
      } catch {
        setUrgentBins((bins || []).filter((b) => Number(b.level) >= 75))
      }
    }
    if (isAlertOpen) loadUrgent()
  }, [isAlertOpen, bins])

  return (
    <header className="bg-[#0b1f1a] text-white py-6 shadow-xl mb-6  border border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center space-x-4">

          <h1 className="text-3xl font-black flex items-center space-x-2">
            <span className="flex items-center">
              <span>Bin</span>
              <i className="fas fa-trash-alt mx-1 text-emerald-300"></i>
              <span>Buzz</span>
            </span>
          </h1>

          <div className="flex space-x-4">

            <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold border border-white/10">
              Total Bins: {(bins || []).length}
            </div>

            <button
              type="button"
              onClick={() => setIsAlertOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-full text-sm font-black transition-colors duration-200 shadow-md shadow-emerald-950/20"
            >
              <span className="inline-flex items-center gap-2">
                <i className="fas fa-bell text-white animate-pulse" />
                ALERT: {urgentBins.length} Bins
              </span>
            </button>



          </div>
        </div>
      </div>

      <Alert
        open={isAlertOpen}
        onClose={() => setIsAlertOpen(false)}
        bins={urgentBins}
        threshold={75}
      />
    </header>
  )
}
