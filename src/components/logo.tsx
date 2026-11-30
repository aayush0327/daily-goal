import { Droplets } from "lucide-react"

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex size-10 items-center justify-center rounded-xl bg-brand-gradient shadow-[0_8px_24px_-10px_var(--primary)]">
        <Droplets className="size-5 text-white" strokeWidth={2.25} />
      </div>
      <div className="leading-tight">
        <div className="text-[17px] font-bold tracking-tight">Hydrafit</div>
        <div className="text-[11px] font-medium tracking-wide text-faint uppercase">Performance OS</div>
      </div>
    </div>
  )
}
