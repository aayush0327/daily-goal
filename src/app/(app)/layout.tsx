import { Suspense } from "react"
import { AppNav, SettingsLink } from "@/components/app-nav"
import { Logo } from "@/components/logo"

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    // Bottom padding leaves room for the phone tab bar and the home indicator
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 md:pt-[max(1.5rem,env(safe-area-inset-top))] md:pb-10">
      <header className="flex items-center justify-between gap-4">
        <Logo />
        <div className="flex items-center gap-2">
          <Suspense>
            <AppNav />
            <SettingsLink />
          </Suspense>
        </div>
      </header>
      {children}
    </div>
  )
}
