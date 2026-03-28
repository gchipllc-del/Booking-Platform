import { getTenantContext, requireRole } from "@/lib/services/tenant";
import { InviteService } from "@/lib/services/invite";
import { errorResponse, successResponse } from "@/lib/utils/api-response";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ orgId: string; inviteId: string }> }
) {
  try {
    const { inviteId } = await params;
    const ctx = await getTenantContext(request);
    requireRole(ctx, "OWNER", "ADMIN");

    await InviteService.revoke(ctx.orgId, inviteId, ctx.dbUserId);
    return successResponse({ deleted: true });
  } catch (error) {
    return errorResponse(error);
  }
}
