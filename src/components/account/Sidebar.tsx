"use client";

import { X } from "lucide-react";
import {
  ReactNode,
  FC,
  useContext,
  createContext,
  useEffect,
} from "react";
import { usePathname } from "next/navigation";
import CustomLink from "@/components/common/CustomLink";
import { cn } from "@/lib/utils";
import { i18n } from "@/i18n/i18n.config";
import { useLanguage } from "@/providers/LanguageContext";
import { getTranslateClient } from "@/i18n/getTranslateClient";

const localePrefixRegex = new RegExp(`^/(${i18n.locales.join("|")})(?=/|$)`);

interface SidebarContextProps {
  onMobileClose?: () => void;
}

const SidebarContext = createContext<SidebarContextProps | undefined>(undefined);

interface SidebarProps {
  children: ReactNode;
  className?: string;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

const Sidebar: FC<SidebarProps> = ({
  children,
  className = "",
  mobileOpen = false,
  onMobileClose,
}) => {
  const lang = useLanguage();
  const {
    dictionary: { General },
  } = getTranslateClient(lang);

  useEffect(() => {
    if (!mobileOpen) return;

    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onMobileClose?.();
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen, onMobileClose]);

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 bg-black/50 z-50 md:hidden transition-opacity duration-200",
          mobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none",
        )}
        onClick={onMobileClose}
        aria-hidden="true"
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 md:static md:bottom-auto md:h-auto",
          "bg-cabgen-400 dark:bg-slate-900 dark:border-r dark:border-border text-white",
          "z-50 md:z-30 flex flex-col",
          "transition-transform duration-200 ease-in-out",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "md:translate-x-0",
          "w-64 md:w-16 lg:w-52 shrink-0",
          className,
        )}
      >
        <div className="p-3 pb-2.5 flex items-center justify-between gap-2 border-b border-white/15 dark:border-border md:hidden">
          <span className="text-white font-semibold text-base px-1">
            CABGen
          </span>
          <button
            type="button"
            onClick={onMobileClose}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-white hover:bg-white/15 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            aria-label={General.closeMenu}
          >
            <X size={20} />
          </button>
        </div>

        <SidebarContext.Provider value={{ onMobileClose }}>
          <ul className="flex-1 md:flex-none md:sticky md:top-20 px-2 py-3 space-y-1">
            {children}
          </ul>
        </SidebarContext.Provider>
      </aside>
    </>
  );
};

interface SidebarItemProps {
  icon: ReactNode;
  text: string;
  href: string;
  disabled?: boolean;
  alert?: boolean;
  indent?: boolean;
  active?: boolean;
}

const SidebarItem: FC<SidebarItemProps> = ({
  icon,
  text,
  href,
  disabled = false,
  alert = false,
  indent = false,
  active,
}) => {
  const pathname = usePathname();
  const ctx = useContext(SidebarContext);
  const normalizedPath = pathname.replace(localePrefixRegex, "") || "/";
  const computedActive =
    href === "/account"
      ? normalizedPath === "/account"
      : normalizedPath === href || normalizedPath.startsWith(`${href}/`);
  const isActive = active ?? computedActive;

  return (
    <li>
      <CustomLink
        href={href}
        disabled={disabled}
        onClick={ctx?.onMobileClose}
        aria-current={isActive ? "page" : undefined}
        aria-label={text}
        className={`
          relative flex items-center py-2.5 px-3 rounded-lg
          transition-colors duration-150 group
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80
          ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}
          ${indent ? "pl-10" : "md:justify-center lg:justify-start"}
          ${
            isActive
              ? "bg-white/20 dark:bg-cabgen-200/80 text-white font-semibold shadow-sm"
              : disabled
                ? "text-white"
                : "text-white/90 hover:text-white hover:bg-white/10 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 font-medium"
          }
        `}
      >
        <span className="flex items-center justify-center w-6 h-6 shrink-0">
          {icon}
        </span>
        <span className="min-w-0 flex-1 ml-3 md:hidden lg:inline truncate text-sm">
          {text}
        </span>
        {alert && (
          <div className="absolute right-2 top-2 w-2 h-2 rounded bg-indigo-400" />
        )}

        <div
          className="
            hidden md:block lg:hidden
            absolute left-full rounded-md px-2.5 py-1.5 ml-3
            bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium shadow-lg border border-white/10
            invisible opacity-0 -translate-x-2 transition-all duration-150 text-nowrap z-50
            group-hover:visible group-hover:opacity-100 group-hover:translate-x-0
          "
        >
          {text}
        </div>
      </CustomLink>
    </li>
  );
};

export { Sidebar, SidebarItem };
