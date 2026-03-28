import crypto from "crypto";
import { db } from "@/lib/db";
import { AuditService } from "./audit";
import {
  ConflictError,
  NotFoundError,
  ForbiddenError,
} from "@/lib/utils/api-response";
import type { CreateInviteInput } from "@booking/types";

const INVITE_EXPIRY_DAYS = 7;

function generateToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export const InviteService = {
  async create(orgId: string, data: CreateInviteInput, actorId: string) {
    // Check if user is already a member
    const existingUser = await db.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      const existingMembership = await db.membership.findUnique({
        where: {
          userId_orgId: { userId: existingUser.id, orgId },
        },
      });

      if (existingMembership) {
        throw new ConflictError("This user is already a member of the organization");
      }
    }

    // Check for pending invite to same email
    const existingInvite = await db.invite.findFirst({
      where: {
        orgId,
        email: data.email,
        accepted: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (existingInvite) {
      throw new ConflictError("A pending invite already exists for this email");
    }

    const invite = await db.invite.create({
      data: {
        orgId,
        email: data.email,
        role: data.role,
        token: generateToken(),
        expiresAt: new Date(
          Date.now() + INVITE_EXPIRY_DAYS * 24 * 60 * 60 * 1000
        ),
      },
    });

    AuditService.log({
      actorId,
      orgId,
      entityType: "Invite",
      entityId: invite.id,
      action: "created",
      metadata: { email: data.email, role: data.role },
    });

    return invite;
  },

  async listPending(orgId: string) {
    return db.invite.findMany({
      where: {
        orgId,
        accepted: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async revoke(orgId: string, inviteId: string, actorId: string) {
    const invite = await db.invite.findFirst({
      where: { id: inviteId, orgId },
    });

    if (!invite) {
      throw new NotFoundError("Invite not found");
    }

    await db.invite.delete({ where: { id: inviteId } });

    AuditService.log({
      actorId,
      orgId,
      entityType: "Invite",
      entityId: inviteId,
      action: "revoked",
      metadata: { email: invite.email },
    });
  },

  async accept(token: string, clerkUserId: string) {
    const invite = await db.invite.findUnique({ where: { token } });

    if (!invite) {
      throw new NotFoundError("Invite not found or already used");
    }

    if (invite.accepted) {
      throw new ConflictError("This invite has already been accepted");
    }

    if (invite.expiresAt < new Date()) {
      throw new ForbiddenError("This invite has expired");
    }

    // Find or wait for user record
    const user = await db.user.findUnique({
      where: { externalAuthId: clerkUserId },
    });

    if (!user) {
      throw new NotFoundError(
        "User record not found — please try again in a moment"
      );
    }

    // Check if already a member
    const existing = await db.membership.findUnique({
      where: { userId_orgId: { userId: user.id, orgId: invite.orgId } },
    });

    if (existing) {
      // Mark invite as accepted anyway
      await db.invite.update({
        where: { id: invite.id },
        data: { accepted: true },
      });
      return { orgId: invite.orgId, alreadyMember: true };
    }

    // Create membership and mark invite accepted atomically
    await db.$transaction([
      db.membership.create({
        data: {
          userId: user.id,
          orgId: invite.orgId,
          role: invite.role,
        },
      }),
      db.invite.update({
        where: { id: invite.id },
        data: { accepted: true },
      }),
    ]);

    AuditService.log({
      actorId: user.id,
      orgId: invite.orgId,
      entityType: "Invite",
      entityId: invite.id,
      action: "accepted",
      metadata: { role: invite.role },
    });

    return { orgId: invite.orgId, alreadyMember: false };
  },
};
