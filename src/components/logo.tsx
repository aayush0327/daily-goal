import { Droplets } from "lucide-react"

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-water shadow-lg shadow-primary/30">
        <Droplets className="size-5 text-white" />
      </div>
      <div className="leading-tight">
        <div className="text-base font-bold tracking-tight">Hydrafit</div>
        <div className="text-xs text-muted-foreground">daily tracker</div>
      </div>
    </div>
  )
}
