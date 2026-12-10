import { memo } from 'react'
import type { DailyRegistration } from '../../types/participant'
import { formatEventDate } from './eventFormat'

type RegistrationChartProps = {
  days: DailyRegistration[]
}

const RegistrationChart = ({ days }: RegistrationChartProps) => {
  const peak = Math.max(1, ...days.map((day) => day.count))

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-900">Registrations over time</h2>
      {days.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">Registrations will appear here by day.</p>
      ) : (
        <div className="mt-5 flex h-44 items-end gap-3 overflow-x-auto">
          {days.map((day) => (
            <div key={day.date} className="flex min-w-16 flex-1 flex-col items-center justify-end">
              <span className="text-xs font-medium text-slate-600">{day.count}</span>
              <div
                className="mt-2 w-full rounded-t-lg bg-teal-700"
                style={{ height: `${Math.max(8, (day.count / peak) * 128)}px` }}
              />
              <span className="mt-2 text-center text-xs text-slate-500">{formatEventDate(day.date)}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default memo(RegistrationChart)
