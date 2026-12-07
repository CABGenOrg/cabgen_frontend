import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import AdminLaboratories from "../AdminLaboratories";
import type { AdminLaboratoryTableResponse } from "@/redux/services/admin/adminLaboratoriesService";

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
  usePathname: () => "/account/admin/laboratories",
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      General: {},
      Errors: {
        loadErrorTitle: "Erro ao carregar dados",
        loadErrorDescription:
          "Não foi possível carregar as informações. Tente novamente.",
        retry: "Tentar novamente",
      },
      Account: {
        admin: {
          laboratories: "Laboratórios",
          newLaboratory: "Novo Laboratório",
          search: "Buscar...",
          name: "Nome",
          abbreviation: "Abreviação",
          isActive: "Ativo",
          actions: "Ações",
          edit: "Editar",
          delete: "Excluir",
          cancel: "Cancelar",
          deleteConfirm: "Tem certeza de que deseja excluir {name}?",
          activeValues: { yes: "Sim", no: "Não" },
          noLaboratories: "Nenhum laboratório encontrado",
          showingLaboratories: "{count} laboratórios",
        },
        option: { laboratory: { other: "Outro" } },
      },
    },
  }),
}));

vi.mock("../AdminLaboratoryModal", () => ({
  default: (props: { initial?: { name?: string } | undefined }) => (
    <div data-testid="laboratory-modal">
      {props.initial ? props.initial.name : "new"}
    </div>
  ),
}));

const mocks = vi.hoisted(() => ({
  labs: {
    data: [] as Array<{
      id: string;
      name: string;
      abbreviation: string;
      is_active: boolean;
    }>,
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  search: {
    data: [] as Array<Record<string, unknown>>,
    error: null as unknown,
    refetch: vi.fn(),
  },
  deleteLaboratory: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminLaboratoriesService", () => ({
  useGetLaboratoriesQuery: () => mocks.labs,
  useGetLaboratoriesByNameOrAbbreviationQuery: () => mocks.search,
  useDeleteLaboratoryMutation: () => [
    mocks.deleteLaboratory,
    { isLoading: false, error: null },
  ],
}));

const rowA: AdminLaboratoryTableResponse = {
  id: "lab-1",
  name: "Fiocruz",
  abbreviation: "FIO",
  is_active: true,
};
const rowB: AdminLaboratoryTableResponse = {
  id: "lab-2",
  name: "Instituto Butantan",
  abbreviation: "IB",
  is_active: false,
};

const loadedState = () => {
  mocks.labs.data = [rowA, rowB];
  mocks.labs.isLoading = false;
  mocks.labs.error = null;
};

// Radix Tooltip (IconButton) requires a provider
const renderPage = () =>
  render(
    <TooltipProvider>
      <AdminLaboratories />
    </TooltipProvider>,
  );

describe("AdminLaboratories", () => {
  beforeEach(() => {
    mocks.labs.refetch.mockReset();
    mocks.search.refetch.mockReset();
    mocks.deleteLaboratory.mockReset();
    mocks.deleteLaboratory.mockReturnValue({
      unwrap: () => Promise.resolve("deleted"),
    });
    loadedState();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders header, table rows and active badges", () => {
    renderPage();
    expect(
      screen.getByRole("heading", { name: "Laboratórios" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Novo Laboratório" }),
    ).toBeTruthy();
    expect(screen.getByText("Fiocruz")).toBeTruthy();
    expect(screen.getByText("FIO")).toBeTruthy();
    expect(screen.getByText("Instituto Butantan")).toBeTruthy();
    expect(screen.getByText("IB")).toBeTruthy();
    expect(screen.getByText("Sim")).toBeTruthy();
    expect(screen.getByText("Não")).toBeTruthy();
    expect(screen.getByText("2 laboratórios")).toBeTruthy();
  });

  it("shows empty state when no laboratories", () => {
    mocks.labs.data = [];
    renderPage();
    expect(
      screen.getByText("Nenhum laboratório encontrado"),
    ).toBeTruthy();
  });

  it("shows error state and retries with the list refetch", async () => {
    const user = userEvent.setup();
    mocks.labs.data = [];
    mocks.labs.error = new Error("boom");
    renderPage();
    expect(screen.getByText("Erro ao carregar dados")).toBeTruthy();
    expect(
      screen.getByText(
        "Não foi possível carregar as informações. Tente novamente.",
      ),
    ).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );
    expect(mocks.labs.refetch).toHaveBeenCalled();
    expect(mocks.search.refetch).not.toHaveBeenCalled();
  });

  it("opens create modal from header action", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(
      screen.getByRole("button", { name: "Novo Laboratório" }),
    );
    expect(screen.getByTestId("laboratory-modal").textContent).toBe("new");
  });

  it("opens edit modal with the row laboratory as initial", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Editar" })[0]);
    expect(screen.getByTestId("laboratory-modal").textContent).toBe("Fiocruz");
  });

  it("deletes a laboratory after confirmation", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getAllByRole("button", { name: "Excluir" })[0]);

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText(/Tem certeza de que deseja excluir Fiocruz\?/),
    ).toBeTruthy();
    await user.click(
      within(dialog).getByRole("button", { name: "Excluir" }),
    );

    await waitFor(() =>
      expect(mocks.deleteLaboratory).toHaveBeenCalledWith("lab-1"),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
