import { getTenantContext, requireRole } from "@/lib/services/tenant";
import { MemberService } from "@/lib/services/member";
import { UpdateMemberRoleSchema } from "@booking/types";
import { errorResponse, successResponse } from "@/lib/utils/api-response";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orgId: string; membershipId: string }> }
) {
  try {
    const { membershipId } = await params;
    const ctx = await getTenantContext(request);
    requireRole(ctx, "OWNER", "ADMIN");

    const body = await request.json();
    const { role } = UpdateMemberRoleSchema.parse(body);
    const updated = await MemberService.updateRole(
      ctx.orgId,
      membershipId,
      role,
      ctx.dbUserId,
      ctx.role
    );

    return successResponse(updated);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ orgId: string; membershipId: string }> }
) {
  try {
    const { membershipId } = await params;
    const ctx = await getTenantContext(request);
    requireRole(ctx, "OWNER", "ADMIN");

    await MemberService.remove(
      ctx.orgId,
      membershipId,
      ctx.dbUserId,
      ctx.role
    );

    return successResponse({ deleted: true });
  } catch (error) {
    return errorResponse(error);
  }
}
