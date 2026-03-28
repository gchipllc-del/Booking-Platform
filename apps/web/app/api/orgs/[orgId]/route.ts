import { getTenantContext, requireRole } from "@/lib/services/tenant";
import { OrgService } from "@/lib/services/org";
import { UpdateOrgSchema } from "@booking/types";
import { errorResponse, successResponse } from "@/lib/utils/api-response";

export async function GET(request: Request) {
  try {
    const ctx = await getTenantContext(request);
    const org = await OrgService.getById(ctx.orgId);
    return successResponse(org);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const ctx = await getTenantContext(request);
    requireRole(ctx, "OWNER", "ADMIN");

    const body = await request.json();
    const data = UpdateOrgSchema.parse(body);
    const org = await OrgService.update(ctx.orgId, data, ctx.dbUserId);

    return successResponse(org);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const ctx = await getTenantContext(request);
    requireRole(ctx, "OWNER");

    await OrgService.delete(ctx.orgId, ctx.dbUserId);
    return successResponse({ deleted: true });
  } catch (error) {
    return errorResponse(error);
  }
}
