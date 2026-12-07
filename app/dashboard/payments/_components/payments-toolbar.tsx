"use client"

import Link from "next/link"
import { Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { PaymentFilters } from "@/lib/payment-filters"
import { StatusFilter } from "./status-filter"

interface PaymentsToolbarProps {
  filters: PaymentFilters
  onQueryChange: (query: string) => void
  onStatusChange: (status: PaymentFilters["status"]) => void
}

/** Search, status filter and the create action. Stacks below md: search on top, then Filter and Create. */
export function PaymentsToolbar({ filters, onQueryChange, onStatusChange }: PaymentsToolbarProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex gap-3 md:gap-5">
        <div className="relative min-w-0 flex-1 md:w-[334px] md:flex-none">
          <Search
            className="pointer-events-none absolute left-5 top-1/2 size-6 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={filters.query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search payments"
            aria-label="Search payments by reference, description, network or amount"
            className="h-14 w-full rounded-full border border-transparent bg-surface pl-14 pr-5 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:h-16"
          />
        </div>
        <StatusFilter value={filters.status} onChange={onStatusChange} />
      </div>
      <Button asChild className="h-14 rounded-full px-8 md:h-16 md:w-60">
        <Link href="/dashboard/payments/new">
          <Plus className="size-[18px] md:hidden" aria-hidden />
          Create Payment
        </Link>
      </Button>
    </div>
  )
}
