"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const orgTypes = [
  { value: "ARTIST", label: "Artist / Band", description: "I'm an independent artist or group" },
  { value: "AGENCY", label: "Agency", description: "I manage multiple artists" },
  { value: "VENUE", label: "Venue", description: "I book talent for my venue" },
  { value: "PROMOTER", label: "Promoter", description: "I organize and promote events" },
] as const;

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [type, setType] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !type) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/orgs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), type }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message || "Failed to create organization");
      }

      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted p-4">
      <div className="w-full max-w-lg rounded-lg border bg-card p-8 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">
          Set up your organization
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tell us a bit about how you'll use the platform.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Org name */}
          <div>
            <label
              htmlFor="orgName"
              className="block text-sm font-medium"
            >
              Organization name
            </label>
            <input
              id="orgName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Rivera Music Group"
              maxLength={100}
              required
              className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Org type */}
          <div>
            <label className="block text-sm font-medium">
              What best describes you?
            </label>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {orgTypes.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setType(opt.value)}
                  className={`rounded-md border p-3 text-left text-sm transition-colors ${
                    type === opt.value
                      ? "border-primary bg-primary/5 text-primary"
                      : "hover:border-primary/40"
                  }`}
                >
                  <span className="font-medium">{opt.label}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {opt.description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !name.trim() || !type}
            className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create organization"}
          </button>
        </form>
      </div>
    </div>
  );
}
