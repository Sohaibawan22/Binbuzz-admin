import React, { useEffect, useMemo } from 'react'
import Dustbins from '../../components/cards/DustBins'

export default function Alert({ open, onClose, bins, threshold = 75 }) {
  const alertBins = useMemo(() => {
    return (bins || []).filter((b) => Number(b.level) >= Number(threshold))
  }, [bins, threshold])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={() => onClose?.()}
      />
      <div className="absolute inset-0 flex items-start justify-center p-4 sm:p-6 overflow-y-auto">
        <div
          className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl border border-gray-200"
          role="dialog"
          aria-modal="true"
          aria-label="Bin alerts"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-red-50 text-red-600">
                <i className="fas fa-bell" />
              </span>
              <div className="leading-tight">
                <div className="text-lg font-semibold text-gray-900">
                  Alerts
                </div>
                <div className="text-sm text-gray-500">
                  Bins with fill level ≥ {threshold}% ({alertBins.length})
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onClose?.()}
              className="h-10 w-10 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50"
              aria-label="Close alerts"
            >
              <i className="fas fa-times" />
            </button>
          </div>

          <div className="p-5">
            {alertBins.length === 0 ? (
              <div className="py-10 text-center">
                <div className="text-gray-900 font-semibold">No alerts</div>
                <div className="text-sm text-gray-500">
                  All bins are below {threshold}%.
                </div>
              </div>
            ) : (
              <Dustbins bins={alertBins} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

