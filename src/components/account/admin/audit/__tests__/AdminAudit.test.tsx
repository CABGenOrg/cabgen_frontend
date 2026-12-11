import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminAudit from "../AdminAudit";
import { formatDateTime } from "@/utils/formatters";
import type {
  AdminAuditFilters,
  AdminAuditResponse,
} from "@/redux/services/admin/adminAuditService";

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
  usePathname: () => "/account/admin/audit",
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      Errors: {
        loadErrorTitle: "Erro ao carregar dados",
        loadErrorDescription: "Não foi possível carregar as informações.",
        retry: "Tentar novamente",
      },
      Account: {
        admin: {
          user: "Usuário",
          audit: {
            title: "Auditoria",
            event: "Evento",
            source: "Origem",
            status: "Status",
            date: "Data",
            metadata: "Metadados",
            filterBySource: "Filtrar por origem",
            filterByStatus: "Filtrar por status",
            filterByDate: "Filtrar por data",
            filterByUser: "Filtrar por usuário",
            filterByEvent: "Filtrar por evento",
            clearFilters: "Limpar filtros",
            noAudit: "Nenhum registro de auditoria encontrado",
            showingAudit: "{count} registros",
          },
        },
      },
    },
  }),
}));

// Combobox (react-window) renders no rows in jsdom; stub echoes page props
vi.mock("@/components/forms/SmartSelect", () => ({
  SmartSelect: (props: {
    value: string;
    onChange: (value: string) => void;
    options: Array<{ value: string; label: string }>;
    placeholder: string;
  }) => (
    <div data-testid="smart-select">
      <span>{props.placeholder}</span>
      <span>{props.value}</span>
      {props.options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => props.onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  ),
}));

const mocks = vi.hoisted(() => ({
  audit: {
    data: undefined as unknown[] | undefined,
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  options: {
    data: {
      users: [{ value: "user-9", label: "Ana" }],
      events: [{ value: "login", label: "Login" }],
    },
    error: null,
  },
  queryArgs: [] as AdminAuditFilters[],
}));

vi.mock("@/redux/services/admin/adminAuditService", () => ({
  useGetAuditQuery: (args: AdminAuditFilters) => {
    mocks.queryArgs.push(args);
    return mocks.audit;
  },
  useGetAuditSelectOptionsQuery: () => mocks.options,
}));

const makeAudit = (over: Record<string, unknown> = {}) =>
  ({
    id: "log-1",
    event: "LOGIN",
    source: "auth",
    status: 200,
    metadata: '{"ip":"10.0.0.1"}',
    created_at: "2026-01-15T10:30:00Z",
    username: "ana",
    ...over,
  }) as unknown as AdminAuditResponse;

const loadedState = () => {
  mocks.audit.data = [
    makeAudit(),
    makeAudit({
      id: "log-2",
      event: "UPLOAD",
      source: "samples",
      status: 201,
      metadata: "",
      created_at: "2026-02-20T08:00:00Z",
      username: "maria",
    }),
  ];
  mocks.audit.isLoading = false;
  mocks.audit.error = null;
};

const lastQueryArgs = () => mocks.queryArgs[mocks.queryArgs.length - 1];

const renderPage = () => render(<AdminAudit />);

describe("AdminAudit", () => {
  beforeEach(() => {
    mocks.queryArgs.length = 0;
    loadedState();
    mocks.audit.refetch.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("renders header, filters and audit rows", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Auditoria" })).toBeTruthy();
    expect(screen.getByPlaceholderText("Filtrar por origem")).toBeTruthy();
    expect(screen.getByPlaceholderText("Filtrar por status")).toBeTruthy();
    expect(screen.getByLabelText("Filtrar por data")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Limpar filtros" }),
    ).toBeDisabled();
    expect(screen.getByText("LOGIN")).toBeTruthy();
    expect(screen.getByText("UPLOAD")).toBeTruthy();
    expect(screen.getByText("ana")).toBeTruthy();
    expect(screen.getByText("maria")).toBeTruthy();
    expect(screen.getByText('{"ip":"10.0.0.1"}')).toBeTruthy();
    expect(
      screen.getByText(formatDateTime("2026-01-15T10:30:00Z", "pt")),
    ).toBeTruthy();
    expect(screen.queryByRole("columnheader", { name: "Fonte" })).toBeNull();
    expect(screen.getByText("2 registros")).toBeTruthy();
  });

  it("shows empty state when there are no audit logs", () => {
    mocks.audit.data = [];
    renderPage();
    expect(
      screen.getByText("Nenhum registro de auditoria encontrado"),
    ).toBeTruthy();
  });

  it("shows error state and retries", async () => {
    const user = userEvent.setup();
    mocks.audit.data = [];
    mocks.audit.error = new Error("boom");
    renderPage();
    expect(screen.getByText("Erro ao carregar dados")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(mocks.audit.refetch).toHaveBeenCalled();
  });

  it("applies the date filter immediately", () => {
    renderPage();
    fireEvent.change(screen.getByLabelText("Filtrar por data"), {
      target: { value: "2026-01-15" },
    });
    expect(lastQueryArgs()?.date).toBe("2026-01-15");
  });

  it("debounces text filters, then clears all filters", async () => {
    // fireEvent: the fake clock deadlocks userEvent's internal waits
    vi.useFakeTimers();
    renderPage();

    fireEvent.change(screen.getByPlaceholderText("Filtrar por origem"), {
      target: { value: "lab" },
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });
    expect(lastQueryArgs()?.source).toBe("lab");

    fireEvent.change(screen.getByLabelText("Filtrar por data"), {
      target: { value: "2026-02-20" },
    });
    expect(lastQueryArgs()?.date).toBe("2026-02-20");

    const clearBtn = screen.getByRole("button", { name: "Limpar filtros (2)" });
    expect(clearBtn).toBeEnabled();
    fireEvent.click(clearBtn);
    expect(lastQueryArgs()).toEqual({
      source: "",
      status: "",
      date: "",
      user_id: "",
      event: "",
    });
    expect(
      (screen.getByPlaceholderText("Filtrar por origem") as HTMLInputElement)
        .value,
    ).toBe("");
    expect(
      (screen.getByLabelText("Filtrar por data") as HTMLInputElement).value,
    ).toBe("");
  });

  it("clears text input via inline clear button", async () => {
    const user = userEvent.setup();
    renderPage();

    const sourceInput = screen.getByPlaceholderText("Filtrar por origem");
    await user.type(sourceInput, "lab");
    await user.click(
      screen.getByRole("button", { name: "Clear Filtrar por origem" }),
    );
    expect(sourceInput).toHaveValue("");
    expect(lastQueryArgs()?.source).toBe("");
  });

  it("captures user and event select filters", async () => {
    const user = userEvent.setup();
    renderPage();
    // option labels come from the select-options query
    await user.click(screen.getByRole("button", { name: "Ana" }));
    expect(lastQueryArgs()?.user_id).toBe("user-9");
    await user.click(screen.getByRole("button", { name: "Login" }));
    expect(lastQueryArgs()).toMatchObject({ user_id: "user-9", event: "login" });
  });
});
