import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Team from "../Team";

vi.mock("next/image", () => ({
  default: ({ src, alt }: Record<string, unknown>) => (
    // eslint-disable-next-line @next/next/no-img-element -- plain img is the mock target
    <img src={src as string} alt={alt as string} data-testid="image" />
  ),
}));

vi.mock("@/i18n/getTranslateServer", () => ({
  getTranslateServer: () => ({
    dictionary: {
      About: {
        Team: {
          sectionTitle: "Equipe",
          roleAnaPaula: "Pesquisadora",
          roleFabricio: "Pesquisador",
          roleFelicita: "Pós-doutoranda",
          roleMelise: "Desenvolvedora",
          roleNicolas: "Desenvolvedor",
          roleDaiana: "Pesquisadora",
          roleRodolpho: "Pesquisador",
          roleClaudio: "Pesquisador",
        },
      },
    },
  }),
}));

describe("Team - Rendering", () => {
  it("renders section title", () => {
    render(<Team lang="pt" />);
    expect(screen.getByText("Equipe")).toBeTruthy();
  });

  it("renders all eight member cards", () => {
    render(<Team lang="pt" />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(8);
  });

  it("renders each member name and its translated role", () => {
    render(<Team lang="pt" />);
    expect(
      screen.getByRole("link", { name: "Ana Paula D'Alincourt Carvalho Assef - Pesquisadora" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Nicolas da Matta Freire Araujo - Desenvolvedor" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Melise Chaves Silveira - Desenvolvedora" }),
    ).toBeTruthy();
  });

  it("links every card to an external profile", () => {
    render(<Team lang="pt" />);
    const links = screen.getAllByRole("link") as HTMLAnchorElement[];
    for (const link of links) {
      expect(link.getAttribute("href")).toMatch(/^https:\/\//);
      expect(link.getAttribute("target")).toBe("_blank");
    }
  });

  it("uses section id for anchor navigation", () => {
    const { container } = render(<Team lang="pt" />);
    expect(container.querySelector('section[id="cabgen team"]')).toBeTruthy();
  });
});
