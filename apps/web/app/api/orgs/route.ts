import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { OrgService } from "@/lib/services/org";
import { CreateOrgSchema } from "@booking/types";
import {
  errorResponse,
  successResponse,
  UnauthenticatedError,
} from "@/lib/utils/api-response";

export async function POST(request: Request) {
  try {
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) throw new UnauthenticatedError();

    const user = await db.user.findUnique({
      where: { externalAuthId: clerkUserId },
    });
    if (!user) throw new UnauthenticatedError("User record not found");

    const body = await request.json();
    const data = CreateOrgSchema.parse(body);
    const org = await OrgService.create(user.id, data);

    return successResponse(org, 201);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET() {
  try {
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) throw new UnauthenticatedError();

    const user = await db.user.findUnique({
      where: { externalAuthId: clerkUserId },
    });
    if (!user) throw new UnauthenticatedError("User record not found");

    const orgs = await OrgService.listForUser(user.id);
    return successResponse(orgs);
  } catch (error) {
    return errorResponse(error);
  }
}
