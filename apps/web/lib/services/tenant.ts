import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { OrgRole } from "@prisma/client";
import { ForbiddenError, UnauthenticatedError } from "@/lib/utils/api-response";

export interface TenantContext {
  userId: string;
  orgId: string;
  role: OrgRole;
  dbUserId: string; // our internal User.id
}

/**
 * Resolve the tenant context for the current request.
 *
 * Reads orgId from the `x-org-id` header (set by the client after org selection).
 * Validates that the authenticated user is a member of that org.
 */
export async function getTenantContext(
  request: Request
): Promise<TenantContext> {
  const { userId: clerkUserId } = await auth();

  if (!clerkUserId) {
    throw new UnauthenticatedError();
  }

  const orgId = request.headers.get("x-org-id");
  if (!orgId) {
    throw new ForbiddenError("Organization context is required");
  }

  // Find our internal user
  const user = await db.user.findUnique({
    where: { externalAuthId: clerkUserId },
  });

  if (!user) {
    throw new UnauthenticatedError("User record not found");
  }

  // Verify membership
  const membership = await db.membership.findUnique({
    where: { userId_orgId: { userId: user.id, orgId } },
  });

  if (!membership) {
    throw new ForbiddenError("You are not a member of this organization");
  }

  // Check that the org hasn't been soft-deleted
  const org = await db.organization.findFirst({
    where: { id: orgId, deletedAt: null },
  });

  if (!org) {
    throw new ForbiddenError("Organization not found");
  }

  return {
    userId: clerkUserId,
    orgId: membership.orgId,
    role: membership.role,
    dbUserId: user.id,
  };
}

/**
 * Guard: throw ForbiddenError if the caller's role is not in the allowed list.
 */
export function requireRole(
  context: TenantContext,
  ...allowedRoles: OrgRole[]
) {
  if (!allowedRoles.includes(context.role)) {
    throw new ForbiddenError(
      `This action requires one of: ${allowedRoles.join(", ")}`
    );
  }
}
