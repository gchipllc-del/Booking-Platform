"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2 } from "lucide-react";

interface OrgSummary {
  orgId: string;
  orgName: string;
  orgType: string;
  role: string;
}

export default function SelectOrgPage() {
  const router = useRouter();
  const [orgs, setOrgs] = useState<OrgSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orgs")
      .then((r) => r.json())
      .then((data) => {
        setOrgs(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  function selectOrg(orgId: string) {
    // Store selected org — in a real app this would use a context provider
    // or cookie. For now we use localStorage as a dev placeholder.
    localStorage.setItem("currentOrgId", orgId);
    router.push("/dashboard");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted p-4">
      <div className="w-full max-w-md rounded-lg border bg-card p-8 shadow-sm">
        <h1 className="text-xl font-semibold tracking-tight">
          Select an organization
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          You belong to multiple organizations. Choose one to continue.
        </p>

        <div className="mt-5 space-y-2">
          {orgs.map((org) => (
            <button
              key={org.orgId}
              onClick={() => selectOrg(org.orgId)}
              className="flex w-full items-center gap-3 rounded-md border p-4 text-left text-sm transition-colors hover:border-primary/40 hover:bg-accent"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <span className="font-medium">{org.orgName}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {org.orgType} · {org.role}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
