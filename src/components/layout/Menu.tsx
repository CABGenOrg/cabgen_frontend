"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import CustomLink from "@/components/common/CustomLink";
import { stripLocalePrefix } from "@/hooks/useUrlQueryState";
import Image from "next/image";
import {
  HomeIcon,
  NetworkIcon,
  DashboardIcon,
  AboutIcon,
  ContactIcon,
  LoginIcon,
  AccountIcon,
  LogoutIcon,
} from "@/components/icons/MenuIcons";
import LanguageSelector from "@/components/layout/LanguageSelector";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { MenuIcon, XIcon } from "lucide-react";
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
    `inline-flex items-center p-1.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
      active
        ? "fill-cabgen-200 dark:fill-cabgen-700 bg-white/15"
        : "fill-white dark:fill-black hover:fill-cabgen-300"
    }`;

  const mobileLinkClass = (active: boolean) =>
    `flex flex-row justify-start items-center gap-2 h-12 px-2 py-2 rounded-lg cursor-pointer transition-colors ${
      active
        ? "bg-cabgen-300/30 font-semibold text-white dark:text-black fill-cabgen-200 dark:fill-cabgen-700"
        : "fill-white dark:fill-black text-white dark:text-black hover:text-cabgen-300 hover:fill-cabgen-300"
    }`;

  const [menuOpen, setMenuOpen] = useState(false);
  const handleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const { isAuthenticated } = useAuth();
  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    await logout(undefined);
    setMenuOpen(false);
    const loginPath = lang === i18n.defaultLocale ? "/login" : `/${lang}/login`;
    window.location.href = loginPath;
  };

  const items = [
    { name: Navbar.home, link: "/", icon: <HomeIcon /> },
    { name: Navbar.network, link: "/network", icon: <NetworkIcon /> },
    { name: Navbar.dashboard, link: "/dashboard", icon: <DashboardIcon /> },
    { name: Navbar.about, link: "/about", icon: <AboutIcon /> },
    { name: Navbar.contact, link: "/contact", icon: <ContactIcon /> },
  ];

  return (
    <nav className="sticky top-0 z-50 shadow-md w-full h-20 bg-cabgen-400 text-white p-2">
      <div className="h-full w-full flex flex-row justify-between items-center px-4 2xl:px-16">
        {/* Logo */}
        <CustomLink href="/">
          <Image
            src="/Menu/fiocruz_logo.png"
            alt="FioCruz logo"
            width={500}
            height={250}
            className="w-auto lg:h-12 h-10 cursor-pointer"
            priority={true}
          />
        </CustomLink>
        {/* Menu */}
        <ul className="hidden md:flex md:flex-row md:justify-center md:items-center md:gap-5">
          {items.map(({ link, name, icon }, idx) => {
            const active = isRouteActive(link);
            return (
              <li key={idx}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <CustomLink
                      href={link}
                      lang={lang}
                      aria-label={name}
                      aria-current={active ? "page" : undefined}
                      className={desktopLinkClass(active)}
                    >
                      {icon}
                    </CustomLink>
                  </TooltipTrigger>
                  <TooltipContent>{name}</TooltipContent>
                </Tooltip>
              </li>
            );
          })}
          {isAuthenticated ? (
            <>
              <li>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <CustomLink
                      href="/account"
                      lang={lang}
                      aria-label={Navbar.account}
                      aria-current={isRouteActive("/account") ? "page" : undefined}
                      className={desktopLinkClass(isRouteActive("/account"))}
                    >
                      <AccountIcon />
                    </CustomLink>
                  </TooltipTrigger>
                  <TooltipContent>{Navbar.account}</TooltipContent>
                </Tooltip>
              </li>
              <li>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={handleLogout}
                      aria-label={Navbar.logout}
                      className="fill-white dark:fill-black hover:fill-cabgen-300 cursor-pointer inline-flex items-center p-1.5 rounded-lg"
                    >
                      <LogoutIcon />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>{Navbar.logout}</TooltipContent>
                </Tooltip>
              </li>
            </>
          ) : (
            <li>
              <Tooltip>
                <TooltipTrigger asChild>
                  <CustomLink
                    href="/login"
                    lang={lang}
                    aria-label={Navbar.login}
                    aria-current={isRouteActive("/login") ? "page" : undefined}
                    className={desktopLinkClass(isRouteActive("/login"))}
                  >
                    <LoginIcon />
                  </CustomLink>
                </TooltipTrigger>
                <TooltipContent>{Navbar.login}</TooltipContent>
              </Tooltip>
            </li>
          )}
          <li className="flex items-center gap-1">
            <LanguageSelector />
            <ThemeToggle />
          </li>
        </ul>
        {/* Menu Icon */}
        <button
          type="button"
          onClick={handleMenu}
          aria-label={General.openMenu}
          aria-expanded={menuOpen}
          className="md:hidden inline-flex items-center justify-center p-1.5 rounded-lg text-white dark:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <MenuIcon className="h-9 w-9" />
        </button>
      </div>
      {/* Hidden Menu */}
      <div
        aria-hidden={!menuOpen}
        className={
          menuOpen
            ? "fixed left-0 top-0 h-auto md:hidden w-full bg-cabgen-400 px-10 py-5 ease-in-out duration-300"
            : "fixed left-0 top-[-1500%] w-screen px-10 py-5 ease-in-out duration-300 invisible pointer-events-none"
        }
      >
        <div className="flex w-full items-center justify-between">
          <CustomLink href="/" onClick={() => setMenuOpen(false)}>
            <Image
              src="/Menu/fiocruz_logo.png"
              alt="FioCruz logo"
              width={500}
              height={250}
              className="w-auto h-10 cursor-pointer"
            />
          </CustomLink>
          <button
            type="button"
            onClick={handleMenu}
            aria-label={General.closeMenu}
            className="inline-flex items-center justify-center p-1.5 rounded-lg text-white dark:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <XIcon className="w-9 h-9" />
          </button>
        </div>
        <div className="flex-col py-3">
          <ul>
            {items.map(({ link, name, icon }, idx) => {
              const active = isRouteActive(link);
              return (
                <li key={idx}>
                  <CustomLink
                    href={link}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={mobileLinkClass(active)}
                  >
                    {icon} {name}
                  </CustomLink>
                </li>
              );
            })}
            {isAuthenticated ? (
              <>
                <li>
                  <CustomLink
                    href="/account"
                    onClick={() => setMenuOpen(false)}
                    aria-current={isRouteActive("/account") ? "page" : undefined}
                    className={mobileLinkClass(isRouteActive("/account"))}
                  >
                    <AccountIcon /> {Navbar.account}
                  </CustomLink>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex flex-row justify-start items-center gap-2 fill-white dark:fill-black text-white dark:text-black hover:text-cabgen-300 hover:fill-cabgen-300 h-12 px-2 py-2 cursor-pointer"
                  >
                    <LogoutIcon /> {Navbar.logout}
                  </button>
                </li>
              </>
            ) : (
              <li>
                <CustomLink
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  aria-current={isRouteActive("/login") ? "page" : undefined}
                  className={mobileLinkClass(isRouteActive("/login"))}
                >
                  <LoginIcon /> {Navbar.login}
                </CustomLink>
              </li>
            )}
            <li className="flex items-center gap-1">
              <LanguageSelector />
              <ThemeToggle />
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Menu;
