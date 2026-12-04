import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Statistics from "../Statistics";

vi.mock("@/i18n/getTranslateServer", () => ({
  getTranslateServer: () => ({
    dictionary: {
      Home: {
        Statistics: {
          sectionTitle: "Estatísticas",
          sectionSubtitle: "da CABGen",
          sectionDescription: "Veja os números da plataforma.",
          loginBtn: "Entrar",
        },
      },
    },
  }),
}));

vi.mock("../BoxInfo", () => ({
  default: () => <div data-testid="box-info" />,
}));

const getHeadingSpans = () =>
  Array.from(
    screen.getByText("Estatísticas").closest("h2")?.children ?? [],
  ).filter((el) => el.tagName === "SPAN") as HTMLElement[];

describe("Statistics - Rendering", () => {
  it("renders heading with title and subtitle spans", () => {
    render(<Statistics lang="pt" />);
    const spans = getHeadingSpans();
    expect(spans[0]?.textContent).toBe("Estatísticas");
    expect(spans[1]?.textContent).toBe("da CABGen");
  });

  it("renders translated description", () => {
    render(<Statistics lang="pt" />);
    expect(screen.getByText("Veja os números da plataforma.")).toBeTruthy();
  });

  it("renders login button linking to the login page", () => {
    render(<Statistics lang="pt" />);
    const link = screen
      .getByRole("button", { name: "Entrar" })
      .closest("a") as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe("/login");
  });

  it("renders BoxInfo metrics grid", () => {
    render(<Statistics lang="pt" />);
    expect(screen.getByTestId("box-info")).toBeTruthy();
  });

  it("uses section id for anchor navigation", () => {
    const { container } = render(<Statistics lang="pt" />);
    expect(
      container.querySelector('section[id="cagben-statistics"]'),
    ).toBeTruthy();
  });
});
