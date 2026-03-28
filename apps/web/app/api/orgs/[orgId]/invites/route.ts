import { getTenantContext, requireRole } from "@/lib/services/tenant";
import { InviteService } from "@/lib/services/invite";
import { CreateInviteSchema } from "@booking/types";
import { errorResponse, successResponse } from "@/lib/utils/api-response";

export async function POST(request: Request) {
  try {
    const ctx = await getTenantContext(request);
    requireRole(ctx, "OWNER", "ADMIN");

    const body = await request.json();
    const data = CreateInviteSchema.parse(body);
    const invite = await InviteService.create(ctx.orgId, data, ctx.dbUserId);

    // TODO: send invite email via SendGrid/Resend
    // For dev, log the accept link
    const acceptUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invites/accept?token=${invite.token}`;
    console.log(`Invite link for ${data.email}: ${acceptUrl}`);

    return successResponse(invite, 201);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET(request: Request) {
  try {
    const ctx = await getTenantContext(request);
    requireRole(ctx, "OWNER", "ADMIN");

    const invites = await InviteService.listPending(ctx.orgId);
    return successResponse(invites);
  } catch (error) {
    return errorResponse(error);
  }
}
