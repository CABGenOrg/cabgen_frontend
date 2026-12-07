import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import AdminHealthServices from "../AdminHealthServices";
import type { AdminHealthServiceTableResponse } from "@/redux/services/admin/adminHealthServicesService";

// jsdom zero-height container renders no virtual rows
vi.mock("@tanstack/react-virtual", () => ({
  useVirtualizer: (options: { count: number }) => {
    const count = options.count ?? 0;
    const rows = Array.from({ length: count }, (_, i) => ({
      index: i,
      start: i * 48,
      key: i,
    }));
    return {
      getVirtualItems: () => rows,
      getTotalSize: () => count * 48,
      measureElement: () => undefined,
    };
  },
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/account/admin/health-services",
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Errors: {
        loadErrorTitle: "Erro ao carregar dados",
        loadErrorDescription:
          "Não foi possível carregar as informações. Tente novamente.",
        retry: "Tentar novamente",
      },
      Account: {
        option: { healthService: { other: "Outro" } },
        admin: {
          healthServices: "Serviços de Saúde",
          newHealthService: "Novo Serviço de Saúde",
          search: "Buscar...",
          name: "Nome",
          type: "Tipo",
          healthServiceTypeValues: { Public: "Público", Private: "Privado" },
          country: "País",
          isActive: "Ativo",
          activeValues: { yes: "Sim", no: "Não" },
          actions: "Ações",
          view: "Ver",
          edit: "Editar",
          delete: "Excluir",
          cancel: "Cancelar",
          deleteConfirm: "Tem certeza de que deseja excluir {name}?",
          noHealthServices: "Nenhum serviço de saúde encontrado",
          showingHealthServices: "{count} serviços de saúde",
        },
      },
    },
  }),
}));

vi.mock("../AdminHealthServiceModal", () => ({
  default: (props: { initial?: { name?: string } | null }) => (
    <div data-testid="health-service-modal">
      {props.initial?.name ?? "new"}
    </div>
  ),
}));

vi.mock("../AdminHealthServiceViewModal", () => ({
  default: (props: { healthService: { name?: string } }) => (
    <div data-testid="health-service-view-modal">{props.healthService.name}</div>
  ),
}));

const mocks = vi.hoisted(() => ({
  full: {
    data: [] as unknown as AdminHealthServiceTableResponse[],
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  search: {
    data: [] as unknown as AdminHealthServiceTableResponse[],
    error: null as unknown,
    refetch: vi.fn(),
  },
  deleteHealthService: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminHealthServicesService", () => ({
  useGetHealthServicesQuery: () => mocks.full,
  useGetHealthServicesByNameQuery: () => mocks.search,
  useDeleteHealthServiceMutation: () => [
    mocks.deleteHealthService,
    { isLoading: false, error: null },
  ],
}));

const makeHealthService = (over: Record<string, unknown> = {}) =>
  ({
    id: "hs-1",
    name: "Hospital Clemente Ferreira",
    type: "Public",
    country: "Brasil",
    city: "Rio de Janeiro",
    contactant: "Dra. Marina",
    contact_email: "contato@hc.gov.br",
    contact_phone: "+55 21 2222-3333",
    is_active: true,
    ...over,
  }) as unknown as AdminHealthServiceTableResponse;

const loadedState = () => {
  mocks.full.data = [
    makeHealthService(),
    makeHealthService({
      id: "hs-2",
      name: "option.healthService.other",
      type: "Private",
      country: "Argentina",
      is_active: false,
    }),
  ];
  mocks.full.isLoading = false;
  mocks.full.error = null;
  mocks.search.data = [];
  mocks.search.error = null;
};

// Radix Tooltip (IconButton) requires a provider
const renderPage = () =>
  render(
    <TooltipProvider>
      <AdminHealthServices />
    </TooltipProvider>,
  );

describe("AdminHealthServices", () => {
  beforeEach(() => {
    loadedState();
    mocks.full.refetch.mockReset();
    mocks.search.refetch.mockReset();
    mocks.deleteHealthService.mockReset();
    mocks.deleteHealthService.mockReturnValue({
      unwrap: () => Promise.resolve(),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders header, table rows and active badges", () => {
    renderPage();
    expect(
      screen.getByRole("heading", { name: "Serviços de Saúde" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Novo Serviço de Saúde" }),
    ).toBeTruthy();
    expect(screen.getByText("Hospital Clemente Ferreira")).toBeTruthy();
    expect(screen.getByText("Público")).toBeTruthy();
    expect(screen.getByText("Brasil")).toBeTruthy();
    expect(screen.getByText("Outro")).toBeTruthy();
    expect(screen.getByText("Privado")).toBeTruthy();
    expect(screen.getByText("Argentina")).toBeTruthy();
    expect(screen.getByText("Sim")).toBeTruthy();
    expect(screen.getByText("Não")).toBeTruthy();
    expect(screen.getByText("2 serviços de saúde")).toBeTruthy();
  });

  it("shows empty state when no health services", () => {
    mocks.full.data = [];
    renderPage();
    expect(
      screen.getByText("Nenhum serviço de saúde encontrado"),
    ).toBeTruthy();
  });

  it("shows error state and retries with the list refetch", async () => {
    const user = userEvent.setup();
    mocks.full.data = [];
    mocks.full.error = new Error("boom");
    renderPage();
    expect(screen.getByText("Erro ao carregar dados")).toBeTruthy();
    expect(
      screen.getByText(
        "Não foi possível carregar as informações. Tente novamente.",
      ),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(mocks.full.refetch).toHaveBeenCalled();
    expect(mocks.search.refetch).not.toHaveBeenCalled();
  });

  it("opens create modal from header action", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(
      screen.getByRole("button", { name: "Novo Serviço de Saúde" }),
    );
    expect(screen.getByTestId("health-service-modal").textContent).toBe("new");
  });

  it("opens edit modal with the row health service", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Editar" })[0]);
    expect(screen.getByTestId("health-service-modal").textContent).toBe(
      "Hospital Clemente Ferreira",
    );
  });

  it("opens view modal with the row health service", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Ver" })[0]);
    expect(screen.getByTestId("health-service-view-modal").textContent).toBe(
      "Hospital Clemente Ferreira",
    );
  });

  it("deletes a health service after confirmation and closes the modal", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Excluir" })[0]);

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText(
        /Tem certeza de que deseja excluir Hospital Clemente Ferreira\?/,
      ),
    ).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Excluir" }),
    );

    await waitFor(() =>
      expect(mocks.deleteHealthService).toHaveBeenCalledWith("hs-1"),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
