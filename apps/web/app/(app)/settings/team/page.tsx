"use client";

import { useState } from "react";
import { Users, Plus, Mail } from "lucide-react";

export default function TeamSettingsPage() {
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("BOOKING_AGENT");
  const [showInviteForm, setShowInviteForm] = useState(false);

  const roles = [
    { value: "ADMIN", label: "Admin" },
    { value: "BOOKING_AGENT", label: "Booking Agent" },
    { value: "MANAGER", label: "Manager" },
    { value: "FINANCE", label: "Finance" },
    { value: "READ_ONLY", label: "Read Only" },
    { value: "VENUE_USER", label: "Venue User" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="h-5 w-5 text-muted-foreground" />
          <h1 className="text-2xl font-semibold tracking-tight">Team</h1>
        </div>
        <button
          onClick={() => setShowInviteForm(!showInviteForm)}
          className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Invite Member
        </button>
      </div>

      {/* Invite form */}
      {showInviteForm && (
        <div className="mt-4 rounded-lg border bg-card p-5">
          <h2 className="text-sm font-medium">Send an Invitation</h2>
          <div className="mt-3 flex gap-3">
            <div className="flex-1">
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@example.com"
                className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="rounded-md border bg-background px-3 py-2 text-sm outline-none"
            >
              {roles.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <button className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              <Mail className="h-4 w-4" />
              Send
            </button>
          </div>
        </div>
      )}

      {/* Members list placeholder */}
      <div className="mt-6 rounded-lg border bg-card">
        <div className="border-b px-5 py-3">
          <h2 className="text-sm font-medium">Members</h2>
        </div>
        <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
          Team members will appear here once the API is connected.
        </div>
      </div>

      {/* Pending invites placeholder */}
      <div className="mt-4 rounded-lg border bg-card">
        <div className="border-b px-5 py-3">
          <h2 className="text-sm font-medium">Pending Invitations</h2>
        </div>
        <div className="flex h-24 items-center justify-center text-sm text-muted-foreground">
          No pending invitations.
        </div>
      </div>
    </div>
  );
}
