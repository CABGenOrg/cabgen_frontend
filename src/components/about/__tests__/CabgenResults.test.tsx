import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import dictionaries from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/i18n.config";
import CabgenResults from "../CabgenResults";

vi.mock("@/i18n/getTranslateServer", () => ({
  getTranslateServer: (locale: Locale) => ({
    dictionary: dictionaries[locale] ?? dictionaries.pt,
  }),
}));

const getHeadingSpans = () =>
  Array.from(
    screen.getByText("CABGen").closest("h2")?.children ?? [],
  ) as HTMLElement[];

describe("CabgenResults - Heading order by locale", () => {
  it("puts subtitle first on non-english locales", () => {
    render(<CabgenResults lang="pt" />);
    const spans = getHeadingSpans();
    expect(spans[0].textContent).toBe("Resultados do ");
    expect(spans[1].textContent).toBe("CABGen");
  });

  it("puts CABGen first on english locale", () => {
    render(<CabgenResults lang="en" />);
    const spans = getHeadingSpans();
    expect(spans[0].textContent).toBe("CABGen");
    expect(spans[1].textContent).toBe(" results");
  });
});

describe("CabgenResults - Interactive Real Components Showcase", () => {
  it("renders all 3 tabs and shows genomic metrics on the first slide initially", () => {
    render(<CabgenResults lang="pt" />);
    expect(screen.getAllByRole("tab")).toHaveLength(3);

    const genomicsSlide = screen.getByTestId("showcase-slide-genomics");
    const resistanceSlide = screen.getByTestId("showcase-slide-resistance");
    const virulenceSlide = screen.getByTestId("showcase-slide-virulence");

    expect(genomicsSlide).toHaveAttribute("data-active", "true");
    expect(resistanceSlide).toHaveAttribute("data-active", "false");
    expect(virulenceSlide).toHaveAttribute("data-active", "false");

    expect(
      within(genomicsSlide).getByText("Klebsiella pneumoniae subsp. pneumoniae"),
    ).toBeInTheDocument();
    expect(within(genomicsSlide).getByText("99.42%")).toBeInTheDocument();
  });

  it("uses section id for anchor navigation", () => {
    const { container } = render(<CabgenResults lang="pt" />);
    expect(container.querySelector('section[id="cabgen-pipeline"]')).toBeTruthy();
  });

  it("switches slides when clicking showcase tabs and renders resistance and virulence details", async () => {
    const user = userEvent.setup();
    render(<CabgenResults lang="pt" />);

    await user.click(screen.getByRole("tab", { name: /Resistência & Mutações/i }));
    const resistanceSlide = screen.getByTestId("showcase-slide-resistance");
    expect(screen.getByTestId("showcase-slide-genomics")).toHaveAttribute(
      "data-active",
      "false",
    );
    expect(resistanceSlide).toHaveAttribute("data-active", "true");
    expect(within(resistanceSlide).getByText("blaKPC-2")).toBeInTheDocument();
    expect(within(resistanceSlide).getByText("qnrB6")).toBeInTheDocument();
    expect(within(resistanceSlide).getByText("MgrB")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Plasmídeos & Virulência/i }));
    const virulenceSlide = screen.getByTestId("showcase-slide-virulence");
    expect(resistanceSlide).toHaveAttribute("data-active", "false");
    expect(virulenceSlide).toHaveAttribute("data-active", "true");
    expect(
      within(virulenceSlide).getByText("IncFIB(pKPHS1)_1"),
    ).toBeInTheDocument();
    expect(
      within(virulenceSlide).getByText("VFC0001"),
    ).toBeInTheDocument();
    expect(
      within(virulenceSlide).getByText("VFC0271"),
    ).toBeInTheDocument();
  });

  it("cycles through slides using previous and next buttons", async () => {
    const user = userEvent.setup();
    render(<CabgenResults lang="pt" />);

    await user.click(screen.getByRole("button", { name: "Próximo resultado" }));
    expect(screen.getByTestId("showcase-slide-resistance")).toHaveAttribute(
      "data-active",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Resultado anterior" }));
    expect(screen.getByTestId("showcase-slide-genomics")).toHaveAttribute(
      "data-active",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Resultado anterior" }));
    expect(screen.getByTestId("showcase-slide-virulence")).toHaveAttribute(
      "data-active",
      "true",
    );
  });

  it("toggles all virulence cards in the resistance tab", async () => {
    const user = userEvent.setup();
    render(<CabgenResults lang="pt" />);

    await user.click(screen.getByRole("tab", { name: /Resistência & Mutações/i }));
    const resistanceSlide = screen.getByTestId("showcase-slide-resistance");
    expect(within(resistanceSlide).getByText("blaKPC-2")).toBeInTheDocument();

    await user.click(
      within(resistanceSlide).getByRole("button", { name: /Recolher tudo/i }),
    );
    expect(within(resistanceSlide).queryByText("blaKPC-2")).toBeNull();
    expect(within(resistanceSlide).queryByText("MgrB")).toBeNull();

    await user.click(
      within(resistanceSlide).getByRole("button", { name: /Expandir tudo/i }),
    );
    expect(within(resistanceSlide).getByText("blaKPC-2")).toBeInTheDocument();
    expect(within(resistanceSlide).getByText("MgrB")).toBeInTheDocument();
  });
});
