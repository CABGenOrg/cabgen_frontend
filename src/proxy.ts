import chain from "./middlewares/chain";
import securityHeadersMiddleware from "./middlewares/securityHeadersMiddleware";
import authMiddleware from "./middlewares/authMiddleware";
import languageMiddleware from "./middlewares/languageMiddleware";
import maintenanceMiddleware from "./middlewares/maintenanceMiddleware";
import blockedURLsMiddleware from "./middlewares/blockedURLsMiddleware";

const middlewares = [
  securityHeadersMiddleware,
  blockedURLsMiddleware,
  authMiddleware,
  maintenanceMiddleware,
  languageMiddleware,
];

export const proxy = chain(middlewares);
export default proxy;

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
