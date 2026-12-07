import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import userEvent from "@testing-library/user-event";
import IconButton from "../IconButton";
import { TooltipProvider } from "@/components/ui/tooltip";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

const renderIcon = (ui: ReactElement) =>
  render(<TooltipProvider>{ui}</TooltipProvider>);

describe("IconButton - Rendering", () => {
  it("renders as button with accessible label", () => {
    renderIcon(<IconButton label="Edit" icon={<span>E</span>} />);
    const button = screen.getByRole("button", { name: "Edit" });
    expect(button.getAttribute("aria-label")).toBe("Edit");
  });

  it("defaults to type=button", () => {
    renderIcon(<IconButton label="Edit" icon={<span>E</span>} />);
    expect(screen.getByRole("button").getAttribute("type")).toBe("button");
  });

  it("renders icon content", () => {
    renderIcon(<IconButton label="Edit" icon={<span data-testid="icon">E</span>} />);
    expect(screen.getByTestId("icon")).toBeTruthy();
  });
});

describe("IconButton - Interaction", () => {
  it("fires onClick when clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderIcon(<IconButton label="Edit" icon={<span>E</span>} onClick={onClick} />);
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("is disabled when disabled prop set", () => {
    renderIcon(<IconButton label="Edit" icon={<span>E</span>} disabled />);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("renders as a link when href is provided", () => {
    renderIcon(
      <IconButton
        label="View"
        icon={<span>V</span>}
        href="/account/analysis/123"
      />,
    );
    const link = screen.getByRole("link", { name: "View" });
    expect(link).toHaveAttribute("href", "/account/analysis/123");
  });
});
