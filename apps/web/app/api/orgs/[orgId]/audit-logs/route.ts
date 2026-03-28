import { getTenantContext, requireRole } from "@/lib/services/tenant";
import { db } from "@/lib/db";
import { errorResponse, successResponse } from "@/lib/utils/api-response";

export async function GET(request: Request) {
  try {
    const ctx = await getTenantContext(request);
    requireRole(ctx, "OWNER", "ADMIN");

    const { searchParams } = new URL(request.url);
    const entityType = searchParams.get("entityType") ?? undefined;
    const action = searchParams.get("action") ?? undefined;
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "50"), 100);
    const cursor = searchParams.get("cursor") ?? undefined;

    const logs = await db.auditLog.findMany({
      where: {
        orgId: ctx.orgId,
        ...(entityType && { entityType }),
        ...(action && { action }),
        ...(cursor && { createdAt: { lt: new Date(cursor) } }),
      },
      orderBy: { createdAt: "desc" },
      take: limit + 1,
      include: {
        actor: { select: { id: true, name: true, email: true } },
      },
    });

    const hasMore = logs.length > limit;
    const results = hasMore ? logs.slice(0, limit) : logs;
    const nextCursor = hasMore
      ? results[results.length - 1].createdAt.toISOString()
      : null;

    return successResponse({ data: results, nextCursor });
  } catch (error) {
    return errorResponse(error);
  }
}
