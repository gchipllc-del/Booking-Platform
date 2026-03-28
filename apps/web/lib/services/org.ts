import { db } from "@/lib/db";
import { OrgRole } from "@prisma/client";
import { AuditService } from "./audit";
import { ConflictError, NotFoundError } from "@/lib/utils/api-response";
import type { CreateOrgInput, UpdateOrgInput } from "@booking/types";

export const OrgService = {
  /**
   * Create an organization and assign the caller as OWNER.
   * Atomic — both records are created in a single transaction.
   */
  async create(dbUserId: string, data: CreateOrgInput) {
    const result = await db.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: data.name,
          type: data.type,
        },
      });

      await tx.membership.create({
        data: {
          userId: dbUserId,
          orgId: org.id,
          role: OrgRole.OWNER,
        },
      });

      return org;
    });

    AuditService.log({
      actorId: dbUserId,
      orgId: result.id,
      entityType: "Organization",
      entityId: result.id,
      action: "created",
      metadata: { name: data.name, type: data.type },
    });

    return result;
  },

  /**
   * Get an organization by ID (only if not soft-deleted).
   */
  async getById(orgId: string) {
    const org = await db.organization.findFirst({
      where: { id: orgId, deletedAt: null },
      include: {
        _count: { select: { members: true } },
      },
    });

    if (!org) {
      throw new NotFoundError("Organization not found");
    }

    return org;
  },

  /**
   * Update org name and/or type.
   */
  async update(orgId: string, data: UpdateOrgInput, actorId: string) {
    const org = await db.organization.update({
      where: { id: orgId },
      data,
    });

    AuditService.log({
      actorId,
      orgId,
      entityType: "Organization",
      entityId: orgId,
      action: "updated",
      metadata: data,
    });

    return org;
  },

  /**
   * Soft-delete an organization.
   */
  async delete(orgId: string, actorId: string) {
    await db.organization.update({
      where: { id: orgId },
      data: { deletedAt: new Date() },
    });

    AuditService.log({
      actorId,
      orgId,
      entityType: "Organization",
      entityId: orgId,
      action: "deleted",
    });
  },

  /**
   * Get the list of orgs a user belongs to.
   */
  async listForUser(dbUserId: string) {
    const memberships = await db.membership.findMany({
      where: { userId: dbUserId },
      include: {
        org: {
          select: { id: true, name: true, type: true, deletedAt: true },
        },
      },
    });

    return memberships
      .filter((m) => m.org.deletedAt === null)
      .map((m) => ({
        orgId: m.org.id,
        orgName: m.org.name,
        orgType: m.org.type,
        role: m.role,
      }));
  },
};
