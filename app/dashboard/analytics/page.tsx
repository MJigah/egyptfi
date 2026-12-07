import Link from "next/link"
import { ChartLine } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/empty-state"

export default function AnalyticsPage() {
  return (
    <EmptyState
      icon={ChartLine}
      className="py-24"
      title="Analytics are on the way"
      description="Volume, conversion and settlement trends will appear here once reporting is switched on for your account."
      action={
        <Button asChild variant="outline" className="min-h-11 rounded-full px-6">
          <Link href="/dashboard">Back to overview</Link>
        </Button>
      }
    />
  )
}
