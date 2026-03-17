import { cn } from '../../utils/cn'

const toneClasses = {
  success: 'text-emerald-700',
  info: 'text-slate-600',
  error: 'text-red-600',
}

export default function StatusMessage({ className, tone = 'info', children }) {
  return (
    <div className={cn('text-sm', toneClasses[tone] ?? toneClasses.info, className)}>
      {children}
    </div>
  )
}

