import { auth } from "@clerk/nextjs/server";
import { InviteService } from "@/lib/services/invite";
import { AcceptInviteSchema } from "@booking/types";
import {
  errorResponse,
  successResponse,
  UnauthenticatedError,
} from "@/lib/utils/api-response";

export async function POST(request: Request) {
  try {
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) throw new UnauthenticatedError();

    const body = await request.json();
    const { token } = AcceptInviteSchema.parse(body);
    const result = await InviteService.accept(token, clerkUserId);

    return successResponse(result);
  } catch (error) {
    return errorResponse(error);
  }
}
