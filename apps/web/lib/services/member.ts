import { db } from "@/lib/db";
import { OrgRole } from "@prisma/client";
import { AuditService } from "./audit";
import {
  ForbiddenError,
  NotFoundError,
} from "@/lib/utils/api-response";

export const MemberService = {
  async list(orgId: string) {
    return db.membership.findMany({
      where: { orgId },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });
  },

  async updateRole(
    orgId: string,
    membershipId: string,
    newRole: OrgRole,
    actorId: string,
    actorRole: OrgRole
  ) {
    const membership = await db.membership.findFirst({
      where: { id: membershipId, orgId },
    });

    if (!membership) {
      throw new NotFoundError("Member not found");
    }

    // Only OWNER can change roles to/from OWNER
    if (
      (membership.role === OrgRole.OWNER || newRole === OrgRole.OWNER) &&
      actorRole !== OrgRole.OWNER
    ) {
      throw new ForbiddenError("Only an owner can modify owner roles");
    }

    // Prevent demoting the last owner
    if (membership.role === OrgRole.OWNER && newRole !== OrgRole.OWNER) {
      const ownerCount = await db.membership.count({
        where: { orgId, role: OrgRole.OWNER },
      });
      if (ownerCount <= 1) {
        throw new ForbiddenError(
          "Cannot demote the last owner — transfer ownership first"
        );
      }
    }

    const updated = await db.membership.update({
      where: { id: membershipId },
      data: { role: newRole },
    });

    AuditService.log({
      actorId,
      orgId,
      entityType: "Membership",
      entityId: membershipId,
      action: "role_changed",
      metadata: {
        userId: membership.userId,
        previousRole: membership.role,
        newRole,
      },
    });

    return updated;
  },

  async remove(
    orgId: string,
    membershipId: string,
    actorId: string,
    actorRole: OrgRole
  ) {
    const membership = await db.membership.findFirst({
      where: { id: membershipId, orgId },
    });

    if (!membership) {
      throw new NotFoundError("Member not found");
    }

    // Cannot remove an owner unless you are an owner
    if (membership.role === OrgRole.OWNER && actorRole !== OrgRole.OWNER) {
      throw new ForbiddenError("Only an owner can remove another owner");
    }

    // Prevent removing the last owner
    if (membership.role === OrgRole.OWNER) {
      const ownerCount = await db.membership.count({
        where: { orgId, role: OrgRole.OWNER },
      });
      if (ownerCount <= 1) {
        throw new ForbiddenError(
          "Cannot remove the last owner of the organization"
        );
      }
    }

    await db.membership.delete({ where: { id: membershipId } });

    AuditService.log({
      actorId,
      orgId,
      entityType: "Membership",
      entityId: membershipId,
      action: "removed",
      metadata: { userId: membership.userId, role: membership.role },
    });
  },
};
