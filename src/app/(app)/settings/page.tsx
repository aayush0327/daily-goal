import { Suspense } from "react"
import { LogOut } from "lucide-react"
import { signOut } from "@/app/(app)/actions"
import { SettingsForm } from "@/components/settings-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getSettings } from "@/lib/data/tracker"

export default function SettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Daily goals</CardTitle>
          <CardDescription>Gym and the 5 km walk are simple done/not done tasks.</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="h-64 animate-pulse rounded-lg bg-muted/40" />}>
            <GoalsForm />
          </Suspense>
        </CardContent>
      </Card>
      <form action={signOut}>
        <Button type="submit" variant="outline" className="h-11 w-full">
          <LogOut /> Sign out
        </Button>
      </form>
    </div>
  )
}

async function GoalsForm() {
  const goals = await getSettings()
  return <SettingsForm goals={goals} />
}
