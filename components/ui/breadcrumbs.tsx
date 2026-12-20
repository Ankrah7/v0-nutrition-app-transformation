"use client"

import Link from "next/link"
import { ChevronRight, Home } from "lucide-react"

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[]
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 sm:mb-6">
      <ol className="flex items-center flex-wrap gap-1 sm:gap-2 text-xs sm:text-sm">
        <li>
          <Link
            href="/"
            className="text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200 transition-colors flex items-center"
          >
            <Home className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="sr-only">Home</span>
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-1 sm:gap-2">
            <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 dark:text-green-600 flex-shrink-0" />
            {item.href ? (
              <Link
                href={item.href}
                className="text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200 transition-colors truncate max-w-[100px] sm:max-w-none"
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-green-800 dark:text-green-200 font-medium truncate max-w-[100px] sm:max-w-none">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
