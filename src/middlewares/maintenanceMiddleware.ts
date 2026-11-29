import { MiddlewareFactory } from "./chain";
import { buildURLWithLanguage } from "@/lib/urls";
import {
  NextFetchEvent,
  NextMiddleware,
  NextRequest,
  NextResponse,
} from "next/server";

const forbiddenURLsRegex =
  /\/(account|login|register|forgot-password|reset-password|confirm-email-update)/i;
const maintenanceRegex = /\/maintenance/i;

const maintenanceMiddleware: MiddlewareFactory = (next: NextMiddleware) => {
  return async (request: NextRequest, _next: NextFetchEvent) => {
    const isInMaintenance = process.env.BACKEND_MAINTENANCE === "true";
    const homeURL = buildURLWithLanguage(request, "/");
    const maintenanceURL = buildURLWithLanguage(request, "/maintenance");

    if (isInMaintenance && forbiddenURLsRegex.test(request.nextUrl.pathname)) {
      return NextResponse.redirect(maintenanceURL);
    }

    if (!isInMaintenance && maintenanceRegex.test(request.nextUrl.pathname)) {
      return NextResponse.redirect(homeURL);
    }

    return next(request, _next);
  };
};

export default maintenanceMiddleware;
