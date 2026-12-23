import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactElement, ReactNode } from "react";
import { Sidebar, SidebarItem } from "../Sidebar";

const mocks = vi.hoisted(() => ({
  pathname: "/account" as string,
  onMobileClose: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      General: { closeMenu: "Fechar menu" },
    },
  }),
}));

// plain anchor keeps tests on Sidebar's own logic, not next/link internals
vi.mock("@/components/common/CustomLink", () => ({
  default: (props: Record<string, unknown>) => {
    const { href, disabled, children, onClick, ...rest } = props;
    void disabled;
    return (
      <a
        href={href as string}
        onClick={(event) => {
          event.preventDefault();
          (onClick as (() => void) | undefined)?.();
        }}
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children as ReactNode}
      </a>
    );
  },
}));

const renderItem = (item: ReactElement) =>
  render(<Sidebar onMobileClose={mocks.onMobileClose}>{item}</Sidebar>);

beforeEach(() => {
  mocks.pathname = "/account";
  mocks.onMobileClose.mockClear();
});

describe("Sidebar", () => {
  it("renders the brand and the translated close button", () => {
    renderItem(<SidebarItem icon={null} text="Sequências" href="/account/sequences" />);
    expect(screen.getByText("CABGen")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Fechar menu" })).toBeTruthy();
  });

  it("closes the mobile menu via the close button", () => {
    renderItem(<SidebarItem icon={null} text="Sequências" href="/account/sequences" />);
    fireEvent.click(screen.getByRole("button", { name: "Fechar menu" }));
    expect(mocks.onMobileClose).toHaveBeenCalledTimes(1);
  });

  it("closes the mobile menu via the overlay", () => {
    const { container } = renderItem(
      <SidebarItem icon={null} text="Sequências" href="/account/sequences" />,
    );
    fireEvent.click(container.querySelector('div[aria-hidden="true"]')!);
    expect(mocks.onMobileClose).toHaveBeenCalledTimes(1);
  });

  it("closes the mobile menu when an item is clicked (context)", () => {
    renderItem(<SidebarItem icon={null} text="Sequências" href="/account/sequences" />);
    fireEvent.click(screen.getByRole("link", { name: "Sequências" }));
    expect(mocks.onMobileClose).toHaveBeenCalledTimes(1);
  });

  it("closes the mobile menu on Escape and locks body scroll when open", () => {
    const { unmount } = render(
      <Sidebar mobileOpen onMobileClose={mocks.onMobileClose}>
        <SidebarItem icon={null} text="Sequências" href="/account/sequences" />
      </Sidebar>,
    );
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(mocks.onMobileClose).toHaveBeenCalledTimes(1);
    unmount();
    expect(document.body.style.overflow).toBe("");
  });
});

describe("SidebarItem", () => {
  it("renders a link with the given icon, text and href", () => {
    renderItem(
      <SidebarItem icon={<i data-testid="item-icon" />} text="Sequências" href="/account/sequences" />,
    );
    const link = screen.getByRole("link", { name: "Sequências" });
    expect(link.getAttribute("href")).toBe("/account/sequences");
    expect(screen.getByTestId("item-icon")).toBeTruthy();
  });

  it("marks the item matching the current path as current page", () => {
    mocks.pathname = "/account/sequences";
    renderItem(
      <>
        <SidebarItem icon={null} text="Sequências" href="/account/sequences" />
        <SidebarItem icon={null} text="Análises" href="/account/analysis" />
      </>,
    );
    expect(
      screen.getByRole("link", { name: "Sequências" }).getAttribute("aria-current"),
    ).toBe("page");
    expect(
      screen.getByRole("link", { name: "Análises" }).getAttribute("aria-current"),
    ).toBeNull();
  });

  it("marks child paths of a non-root item as current page", () => {
    mocks.pathname = "/account/sequences/42";
    renderItem(<SidebarItem icon={null} text="Sequências" href="/account/sequences" />);
    expect(
      screen.getByRole("link", { name: "Sequências" }).getAttribute("aria-current"),
    ).toBe("page");
  });

  it("keeps /account active only on exact match", () => {
    mocks.pathname = "/account/sequences";
    renderItem(
      <>
        <SidebarItem icon={null} text="Visão geral" href="/account" />
        <SidebarItem icon={null} text="Sequências" href="/account/sequences" />
      </>,
    );
    expect(
      screen.getByRole("link", { name: "Visão geral" }).getAttribute("aria-current"),
    ).toBeNull();
    expect(
      screen.getByRole("link", { name: "Sequências" }).getAttribute("aria-current"),
    ).toBe("page");
  });

  it("ignores the locale prefix when matching the current path", () => {
    mocks.pathname = "/es/account/sequences";
    renderItem(<SidebarItem icon={null} text="Sequências" href="/account/sequences" />);
    expect(
      screen.getByRole("link", { name: "Sequências" }).getAttribute("aria-current"),
    ).toBe("page");
  });

  it("respects explicit active prop override over pathname matching", () => {
    mocks.pathname = "/account/analysis/42";
    renderItem(
      <>
        <SidebarItem
          icon={null}
          text="Análises"
          href="/account/analysis"
          active={false}
        />
        <SidebarItem
          icon={null}
          text="Admin"
          href="/account/admin"
          active={true}
        />
      </>,
    );
    expect(
      screen.getByRole("link", { name: "Análises" }).getAttribute("aria-current"),
    ).toBeNull();
    expect(
      screen.getByRole("link", { name: "Admin" }).getAttribute("aria-current"),
    ).toBe("page");
  });

  it("shows the alert badge only when alert is set", () => {
    renderItem(
      <>
        <SidebarItem icon={null} text="Sequências" href="/account/sequences" />
        <SidebarItem icon={null} text="Segurança" href="/account/security" alert />
      </>,
    );
    expect(
      screen.getByRole("link", { name: "Sequências" }).querySelector(".bg-indigo-400"),
    ).toBeNull();
    expect(
      screen.getByRole("link", { name: "Segurança" }).querySelector(".bg-indigo-400"),
    ).toBeTruthy();
  });

  it("styles a disabled item as non-interactive", () => {
    renderItem(
      <SidebarItem icon={null} text="Sequências" href="/account/sequences" disabled />,
    );
    const link = screen.getByRole("link", { name: "Sequências" });
    expect(link.className).toContain("opacity-40");
    expect(link.className).toContain("cursor-not-allowed");
  });

  it("indents an item when indent is set", () => {
    renderItem(
      <SidebarItem icon={null} text="Sequências" href="/account/sequences" indent />,
    );
    expect(screen.getByRole("link", { name: "Sequências" }).className).toContain("pl-10");
  });
});
