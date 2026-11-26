import { Suspense } from "react"
import { AppNav } from "@/components/app-nav"
import { Logo } from "@/components/logo"

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6">
      <header className="flex items-center justify-between gap-4">
        <Logo />
        <Suspense>
          <AppNav />
        </Suspense>
      </header>
      {children}
    </div>
  )
}
