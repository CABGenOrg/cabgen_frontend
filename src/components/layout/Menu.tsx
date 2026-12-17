"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import CustomLink from "@/components/common/CustomLink";
import { stripLocalePrefix } from "@/hooks/useUrlQueryState";
import Image from "next/image";
import {
  BarChart3,
  Home,
  Info,
  LogIn,
  LogOut,
  Mail,
  Menu as MenuIcon,
  Network,
  User,
  X,
} from "lucide-react";
import LanguageSelector from "@/components/layout/LanguageSelector";
import ThemeToggle from "@/components/layout/ThemeToggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getTranslateClient } from "@/i18n/getTranslateClient";
import { i18n, Locale } from "@/i18n/i18n.config";
import { useAuth } from "@/providers/AuthContext";
import { useLogoutMutation } from "@/redux/services/auth/authService";

const Menu = ({ lang }: { lang: Locale }) => {
  const {
    dictionary: { Menu: Navbar, General },
  } = getTranslateClient(lang);

  const pathname = usePathname() ?? "/";
  const normalizedPath = stripLocalePrefix(pathname);
  const isRouteActive = (link: string) =>
    link === "/"
      ? normalizedPath === "/"
      : normalizedPath === link || normalizedPath.startsWith(`${link}/`);

  const desktopLinkClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-lg text-base whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
      active
        ? "bg-white/20 dark:bg-cabgen-200/80 text-white font-semibold shadow-sm"
        : "text-white/90 hover:text-white hover:bg-white/10 dark:text-slate-200 dark:hover:bg-white/10 font-medium"
    }`;

  const mobileLinkClass = (active: boolean) =>
    `flex items-center gap-3 h-11 px-3 rounded-lg text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
      active
        ? "bg-white/20 dark:bg-cabgen-200/80 text-white font-semibold"
        : "text-white/90 hover:text-white hover:bg-white/10 dark:text-slate-200 dark:hover:bg-white/10 font-medium"
    }`;

  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const { isAuthenticated } = useAuth();
  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    await logout(undefined);
    setMenuOpen(false);
    const loginPath = lang === i18n.defaultLocale ? "/login" : `/${lang}/login`;
    window.location.href = loginPath;
  };

  const items = [
    { name: Navbar.home, link: "/", icon: <Home size={18} /> },
    { name: Navbar.network, link: "/network", icon: <Network size={18} /> },
    {
      name: Navbar.dashboard,
      link: "/dashboard",
      icon: <BarChart3 size={18} />,
    },
    { name: Navbar.about, link: "/about", icon: <Info size={18} /> },
    { name: Navbar.contact, link: "/contact", icon: <Mail size={18} /> },
  ];

  const accountActive = isRouteActive("/account");
  const loginActive = isRouteActive("/login");

  return (
    <>
      <nav className="sticky top-0 z-50 h-20 w-full bg-cabgen-400 dark:bg-slate-900 dark:border-b dark:border-border text-white shadow-md">
      <div className="h-full max-w-[1600px] mx-auto flex items-center justify-between gap-4 px-4 lg:px-8">
        {/* Left: Brand Logo */}
        <CustomLink
          href="/"
          className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <Image
            src="/Menu/fiocruz_logo.png"
            alt="FioCruz logo"
            width={500}
            height={250}
            className="w-auto h-10 lg:h-11"
            priority={true}
          />
        </CustomLink>

        {/* Center: Primary Navigation */}
        <ul className="hidden lg:flex items-center gap-1.5">
          {items.map(({ link, name, icon }) => {
            const active = isRouteActive(link);
            return (
              <li key={link}>
                <CustomLink
                  href={link}
                  lang={lang}
                  aria-current={active ? "page" : undefined}
                  className={desktopLinkClass(active)}
                >
                  {icon}
                  <span>{name}</span>
                </CustomLink>
              </li>
            );
          })}
        </ul>

        {/* Right: Utilities & Account/Auth */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <LanguageSelector />
          <ThemeToggle />
          <span
            className="h-5 w-px bg-white/25 dark:bg-border"
            aria-hidden="true"
          />
          {isAuthenticated ? (
            <div className="flex items-center gap-1.5">
              <CustomLink
                href="/account"
                lang={lang}
                aria-label={Navbar.account}
                aria-current={accountActive ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-base whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                  accountActive
                    ? "bg-white/25 dark:bg-cabgen-200 text-white font-semibold"
                    : "bg-white/15 hover:bg-white/25 dark:bg-white/10 dark:hover:bg-white/15 text-white font-medium"
                }`}
              >
                <User size={18} />
                <span>{Navbar.account}</span>
              </CustomLink>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label={Navbar.logout}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-white/90 hover:text-white hover:bg-red-500/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                  >
                    <LogOut size={18} />
                  </button>
                </TooltipTrigger>
                <TooltipContent>{Navbar.logout}</TooltipContent>
              </Tooltip>
            </div>
          ) : (
            <CustomLink
              href="/login"
              lang={lang}
              aria-current={loginActive ? "page" : undefined}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-base font-semibold bg-white text-cabgen-200 hover:bg-white/90 dark:bg-cabgen-100 dark:text-slate-950 dark:hover:bg-cabgen-100/90 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <LogIn size={18} />
              <span>{Navbar.login}</span>
            </CustomLink>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={General.openMenu}
          aria-expanded={menuOpen}
          className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg text-white hover:bg-white/15 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <MenuIcon size={24} />
        </button>
      </div>

      </nav>

      {/* Mobile Slide-Over Drawer */}
      {menuOpen && (
        <div className="lg:hidden">
          <div
            data-testid="mobile-menu-backdrop"
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-50 bg-black/50"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={General.openMenu}
            className="fixed top-0 right-0 bottom-0 z-50 h-dvh w-72 max-w-[85vw] bg-cabgen-400 dark:bg-slate-900 text-white shadow-2xl border-l border-white/15 dark:border-border flex flex-col"
          >
            <div className="h-20 px-4 flex items-center justify-between border-b border-white/15 dark:border-border shrink-0">
              <CustomLink
                href="/"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <Image
                  src="/Menu/fiocruz_logo.png"
                  alt="FioCruz logo"
                  width={500}
                  height={250}
                  className="w-auto h-9"
                />
              </CustomLink>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={General.closeMenu}
                className="h-10 w-10 inline-flex items-center justify-center rounded-lg text-white hover:bg-white/15 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
              <ul>
                {items.map(({ link, name, icon }) => {
                  const active = isRouteActive(link);
                  return (
                    <li key={link}>
                      <CustomLink
                        href={link}
                        lang={lang}
                        onClick={() => setMenuOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={mobileLinkClass(active)}
                      >
                        {icon}
                        <span>{name}</span>
                      </CustomLink>
                    </li>
                  );
                })}
              </ul>

              <div className="my-3 border-t border-white/15 dark:border-border" />

              {isAuthenticated ? (
                <div className="space-y-1">
                  <CustomLink
                    href="/account"
                    lang={lang}
                    onClick={() => setMenuOpen(false)}
                    aria-current={accountActive ? "page" : undefined}
                    className={mobileLinkClass(accountActive)}
                  >
                    <User size={18} />
                    <span>{Navbar.account}</span>
                  </CustomLink>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 h-11 px-3 rounded-lg text-base font-medium text-white/90 hover:text-white hover:bg-red-500/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                  >
                    <LogOut size={18} />
                    <span>{Navbar.logout}</span>
                  </button>
                </div>
              ) : (
                <CustomLink
                  href="/login"
                  lang={lang}
                  onClick={() => setMenuOpen(false)}
                  aria-current={loginActive ? "page" : undefined}
                  className="flex items-center justify-center gap-2 h-11 px-4 rounded-lg text-base font-semibold bg-white text-cabgen-200 hover:bg-white/90 dark:bg-cabgen-100 dark:text-slate-950 dark:hover:bg-cabgen-100/90 shadow-sm transition-colors"
                >
                  <LogIn size={18} />
                  <span>{Navbar.login}</span>
                </CustomLink>
              )}
            </div>

            <div className="px-4 py-4 border-t border-white/15 dark:border-border flex items-center justify-between gap-2 shrink-0">
              <LanguageSelector />
              <ThemeToggle />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Menu;
