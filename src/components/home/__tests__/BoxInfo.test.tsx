import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BoxInfo from "../BoxInfo";

const mocks = vi.hoisted(() => ({
  metrics: {
    data: undefined as unknown,
    isLoading: false,
    error: null as unknown,
  },
  refetch: vi.fn(),
}));

vi.mock("next/image", () => ({
  default: ({ src, alt }: Record<string, unknown>) => (
    // eslint-disable-next-line @next/next/no-img-element -- plain img is the mock target
    <img src={src as string} alt={alt as string} data-testid="image" />
  ),
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      Home: {
        BoxInfo: {
          samplesInfoSg: "amostra",
          samplesInfoPl: "amostras",
          speciesInfoSg: "espécie",
          speciesInfoPl: "espécies",
          genesInfoSg: "gene",
          genesInfoPl: "genes",
          countriesInfoSg: "país",
          countriesInfoPl: "países",
        },
      },
      Errors: {
        loadErrorTitle: "Erro ao carregar",
        loadErrorDescription: "Tente novamente mais tarde",
        retry: "Tentar novamente",
      },
    },
  }),
}));

vi.mock("@/redux/services/metrics/metricsService", () => ({
  useGetMetricsQuery: () => ({ ...mocks.metrics, refetch: mocks.refetch }),
}));

describe("BoxInfo", () => {
  beforeEach(() => {
    mocks.metrics.data = undefined;
    mocks.metrics.isLoading = false;
    mocks.metrics.error = null;
    mocks.refetch.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("shows skeleton while metrics are loading", () => {
    mocks.metrics.isLoading = true;
    const { container } = render(<BoxInfo />);
    expect(container.querySelector(".animate-pulse")).toBeTruthy();
    expect(screen.queryByText(/amostra/)).toBeNull();
  });

  it("shows error state and refetches metrics on retry", async () => {
    const user = userEvent.setup();
    mocks.metrics.error = new Error("fail");
    render(<BoxInfo />);
    expect(screen.getByText("Erro ao carregar")).toBeTruthy();
    expect(screen.getByText("Tente novamente mais tarde")).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );
    expect(mocks.refetch).toHaveBeenCalledTimes(1);
  });

  it("renders metric counts with singular for 1 and plural otherwise", () => {
    mocks.metrics.data = {
      total_samples: 1,
      total_species: 2,
      total_resistance_genes: 3,
      total_countries: 4,
    };
    const { container } = render(<BoxInfo />);
    const boxes = Array.from(container.querySelectorAll("div.bg-muted"));
    expect(boxes).toHaveLength(4);
    expect(boxes[0]?.textContent).toContain("1 amostra");
    expect(boxes[1]?.textContent).toContain("2 espécies");
    expect(boxes[2]?.textContent).toContain("3 genes");
    expect(boxes[3]?.textContent).toContain("4 países");
  });

  it("renders one image per metric with localized alt", () => {
    mocks.metrics.data = {
      total_samples: 1,
      total_species: 2,
      total_resistance_genes: 3,
      total_countries: 4,
    };
    render(<BoxInfo />);
    const imgs = screen.getAllByTestId("image") as HTMLImageElement[];
    expect(imgs.map((img) => img.getAttribute("src"))).toEqual([
      "/Home/dna_freepik.png",
      "/Home/bacteria_freepik.png",
      "/Home/mutation_freepik.png",
      "/Home/earth_freepik.png",
    ]);
    expect(imgs[0]?.getAttribute("alt")).toBe("amostra");
  });

  it("falls back to zero counts when metrics are undefined", () => {
    const { container } = render(<BoxInfo />);
    const boxes = Array.from(container.querySelectorAll("div.bg-muted"));
    expect(boxes).toHaveLength(4);
    expect(boxes[0]?.textContent).toContain("0 amostras");
  });
});
