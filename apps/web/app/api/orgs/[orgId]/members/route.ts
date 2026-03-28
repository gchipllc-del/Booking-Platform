import { getTenantContext } from "@/lib/services/tenant";
import { MemberService } from "@/lib/services/member";
import { errorResponse, successResponse } from "@/lib/utils/api-response";

export async function GET(request: Request) {
  try {
    const ctx = await getTenantContext(request);
    const members = await MemberService.list(ctx.orgId);
    return successResponse(members);
  } catch (error) {
    return errorResponse(error);
  }
}
