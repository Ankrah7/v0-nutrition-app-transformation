import type { ReactNode } from "react"
import Link from "next/link"
import Image from "next/image"

interface AuthShellProps {
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2" aria-label="VitaVege home">
            <span className="relative h-9 w-9">
              <Image src="/logo.png" alt="" fill className="object-contain" priority />
            </span>
            <span className="text-xl font-bold tracking-tight text-foreground">VitaVege</span>
          </Link>
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-foreground text-balance sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  )
}
