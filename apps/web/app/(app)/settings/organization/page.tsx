"use client";

import { useState } from "react";
import { Settings } from "lucide-react";

export default function OrgSettingsPage() {
  const [orgName, setOrgName] = useState("");
  const [saving, setSaving] = useState(false);

  return (
    <div>
      <div className="flex items-center gap-3">
        <Settings className="h-5 w-5 text-muted-foreground" />
        <h1 className="text-2xl font-semibold tracking-tight">
          Organization Settings
        </h1>
      </div>

      <div className="mt-6 max-w-lg space-y-6">
        <div className="rounded-lg border bg-card p-5">
          <h2 className="text-sm font-medium">Organization Name</h2>
          <input
            type="text"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="Your organization name"
            className="mt-2 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
          <button
            disabled={saving}
            className="mt-3 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>

        <div className="rounded-lg border border-destructive/30 bg-card p-5">
          <h2 className="text-sm font-medium text-destructive">Danger Zone</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Deleting your organization is permanent and cannot be undone.
          </p>
          <button className="mt-3 rounded-md border border-destructive px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10">
            Delete Organization
          </button>
        </div>
      </div>
    </div>
  );
}
