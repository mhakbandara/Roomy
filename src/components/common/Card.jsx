import { cn } from '../../utils/cn'

export default function Card({ className, children }) {
  return (
    <div
      className={cn(
        'rounded-3xl border border-slate-200 bg-white shadow-sm',
        className,
      )}
    >
      {children}
    </div>
  )
}

