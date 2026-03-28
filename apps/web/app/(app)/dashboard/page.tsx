import {
  Target,
  Calendar,
  DollarSign,
  Activity,
  Send,
} from "lucide-react";

const widgets = [
  {
    title: "Open Pipeline",
    description: "Active opportunities",
    icon: Target,
  },
  {
    title: "Upcoming Events",
    description: "Next 30 days",
    icon: Calendar,
  },
  {
    title: "Revenue",
    description: "Booked / Collected / Outstanding",
    icon: DollarSign,
  },
  {
    title: "Recent Activity",
    description: "Latest actions across your team",
    icon: Activity,
  },
  {
    title: "Outreach Stats",
    description: "Sent / Replied / Conversion",
    icon: Send,
  },
];

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Overview of your booking operations.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {widgets.map((widget) => (
          <div
            key={widget.title}
            className="rounded-lg border bg-card p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
                <widget.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-medium">{widget.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {widget.description}
                </p>
              </div>
            </div>
            <div className="mt-4 flex h-20 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
              No data yet
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
