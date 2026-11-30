import { Suspense } from "react"
import { LogOut, Target, UserRound } from "lucide-react"
import { signOut } from "@/app/(app)/actions"
import { SettingsForm } from "@/components/settings-form"
import { Button } from "@/components/ui/button"
import { requireUser } from "@/lib/data/auth"
import { getSettings } from "@/lib/data/tracker"

export default function SettingsPage() {
  return (
    <>
      <header>
        <p className="text-sm font-medium text-muted-foreground">Configuration</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Settings</h1>
      </header>
      <div className="grid items-start gap-4 lg:grid-cols-12">
        <section className="surface flex flex-col gap-5 p-5 sm:p-6 lg:col-span-7">
          <SectionTitle icon={Target} title="Daily goals" description="Targets for water and protein" />
          <Suspense fallback={<div className="skeleton h-64" />}>
            <GoalsForm />
          </Suspense>
        </section>
        <section className="surface flex flex-col gap-5 p-5 sm:p-6 lg:col-span-5">
          <SectionTitle icon={UserRound} title="Account" description="Your Hydrafit login" />
          <Suspense fallback={<div className="skeleton h-12" />}>
            <AccountEmail />
          </Suspense>
          <form action={signOut}>
            <Button
              type="submit"
              variant="outline"
              className="h-12 w-full rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10"
            >
              <LogOut /> Sign out
            </Button>
          </form>
        </section>
      </div>
    </>
  )
}

function SectionTitle({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Target
  title: string
  description: string
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/25">
        <Icon className="size-5" />
      </div>
      <div>
        <p className="text-base font-semibold tracking-tight">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}

async function GoalsForm() {
  const goals = await getSettings()
  return <SettingsForm goals={goals} />
}

async function AccountEmail() {
  const { email } = await requireUser()
  return (
    <div className="rounded-xl border border-border bg-surface/60 px-4 py-3">
      <p className="text-xs text-faint">Signed in as</p>
      <p className="truncate font-medium">{email ?? "Unknown email"}</p>
    </div>
  )
}
