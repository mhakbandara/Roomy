import { cn } from '../../utils/cn'

export default function Checkbox({ className, label, ...props }) {
  return (
    <label className={cn('inline-flex items-center gap-2 text-sm', className)}>
      <input
        {...props}
        type="checkbox"
        className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900/20"
      />
      {label ? <span className="text-slate-700">{label}</span> : null}
    </label>
  )
}

