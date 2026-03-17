import { cn } from '../../utils/cn'

export default function Input({
  className,
  label,
  hint,
  error,
  leading,
  trailing,
  ...props
}) {
  return (
    <label className="block">
      {label ? (
        <div className="text-sm font-medium text-slate-800">{label}</div>
      ) : null}
      <div className="mt-2 relative">
        {leading ? (
          <div className="absolute inset-y-0 left-3 flex items-center text-slate-400">
            {leading}
          </div>
        ) : null}
        <input
          {...props}
          className={cn(
            'w-full h-11 rounded-2xl border bg-white px-4 text-sm text-slate-900 outline-none transition-shadow focus:ring-4',
            leading ? 'pl-10' : '',
            trailing ? 'pr-10' : '',
            error
              ? 'border-red-300 focus:ring-red-500/10'
              : 'border-slate-200 focus:ring-slate-900/10',
            className,
          )}
        />
        {trailing ? (
          <div className="absolute inset-y-0 right-3 flex items-center">
            {trailing}
          </div>
        ) : null}
      </div>
      {error ? (
        <div className="mt-2 text-sm text-red-600">{error}</div>
      ) : hint ? (
        <div className="mt-2 text-sm text-slate-500">{hint}</div>
      ) : null}
    </label>
  )
}

