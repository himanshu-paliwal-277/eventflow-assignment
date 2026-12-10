import { memo } from 'react'

type StatCardProps = {
  label: string
  value: number
}

const StatCard = ({ label, value }: StatCardProps) => {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
    </article>
  )
}

export default memo(StatCard)
