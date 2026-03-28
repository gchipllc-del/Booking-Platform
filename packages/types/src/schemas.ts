import { z } from "zod";

// ---------------------------------------------------------------------------
// Org types (mirroring Prisma enums for use outside of Prisma context)
// ---------------------------------------------------------------------------

export const OrgTypeEnum = z.enum(["ARTIST", "AGENCY", "VENUE", "PROMOTER"]);
export type OrgType = z.infer<typeof OrgTypeEnum>;

export const OrgRoleEnum = z.enum([
  "OWNER",
  "ADMIN",
  "BOOKING_AGENT",
  "MANAGER",
  "FINANCE",
  "READ_ONLY",
  "VENUE_USER",
]);
export type OrgRole = z.infer<typeof OrgRoleEnum>;

// Roles that can be assigned via invite (OWNER is only set at org creation)
export const AssignableRoleEnum = z.enum([
  "ADMIN",
  "BOOKING_AGENT",
  "MANAGER",
  "FINANCE",
  "READ_ONLY",
  "VENUE_USER",
]);

// ---------------------------------------------------------------------------
// Organization schemas
// ---------------------------------------------------------------------------

export const CreateOrgSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Organization name is required")
    .max(100, "Organization name must be 100 characters or fewer"),
  type: OrgTypeEnum,
});
export type CreateOrgInput = z.infer<typeof CreateOrgSchema>;

export const UpdateOrgSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Organization name is required")
    .max(100, "Organization name must be 100 characters or fewer")
    .optional(),
  type: OrgTypeEnum.optional(),
});
export type UpdateOrgInput = z.infer<typeof UpdateOrgSchema>;

// ---------------------------------------------------------------------------
// Invite schemas
// ---------------------------------------------------------------------------

export const CreateInviteSchema = z.object({
  email: z.string().email("A valid email address is required"),
  role: AssignableRoleEnum,
});
export type CreateInviteInput = z.infer<typeof CreateInviteSchema>;

export const AcceptInviteSchema = z.object({
  token: z.string().min(1, "Invite token is required"),
});
export type AcceptInviteInput = z.infer<typeof AcceptInviteSchema>;

// ---------------------------------------------------------------------------
// Member schemas
// ---------------------------------------------------------------------------

export const UpdateMemberRoleSchema = z.object({
  role: OrgRoleEnum,
});
export type UpdateMemberRoleInput = z.infer<typeof UpdateMemberRoleSchema>;
