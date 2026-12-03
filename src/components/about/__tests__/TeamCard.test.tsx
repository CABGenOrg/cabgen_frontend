import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import TeamCard from "../TeamCard";

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    className,
  }: Record<string, unknown>) => (
    // eslint-disable-next-line @next/next/no-img-element -- plain img is the mock target
    <img
      src={src as string}
      alt={alt as string}
      className={className as string}
      data-testid="image"
    />
  ),
}));

const member = {
  name: "Ana Paula",
  role: "Pesquisadora",
  photo: "/About/ana.png",
  link: "https://lattes.cnpq.br/5196425284967145",
};

const getLink = () =>
  screen.getByRole("link", { name: "Ana Paula - Pesquisadora" }) as HTMLAnchorElement;

describe("TeamCard - Rendering", () => {
  it("renders member name and role", () => {
    render(<TeamCard {...member} />);
    expect(screen.getByText("Ana Paula")).toBeTruthy();
    expect(screen.getByText("Pesquisadora")).toBeTruthy();
  });

  it("links to external profile with safe target", () => {
    render(<TeamCard {...member} />);
    const link = getLink();
    expect(link.getAttribute("href")).toBe(member.link);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("sets aria-label with name and role", () => {
    render(<TeamCard {...member} />);
    expect(getLink()).toBeTruthy();
  });

  it("renders photo with member name as alt", () => {
    render(<TeamCard {...member} />);
    const img = screen.getByTestId("image") as HTMLImageElement;
    expect(img.getAttribute("src")).toBe(member.photo);
    expect(img.getAttribute("alt")).toBe("Ana Paula");
  });
});
