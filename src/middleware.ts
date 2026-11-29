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
const middleware = chain(middlewares);
export default middleware;

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
