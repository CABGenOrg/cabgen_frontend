import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminHealthServiceModal from "../AdminHealthServiceModal";
import type { AdminHealthServiceTableResponse } from "@/redux/services/admin/adminHealthServicesService";

// jsdom polyfills for Radix Select
window.HTMLElement.prototype.hasPointerCapture = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();
window.HTMLElement.prototype.scrollIntoView = vi.fn();

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Errors: {
        optionsLoadError:
          "Não foi possível carregar as opções do formulário. Tente recarregar a página.",
      },
      Account: {
        admin: {
          newHealthService: "Novo Serviço de Saúde",
          editHealthService: "Editar Serviço de Saúde",
          edit: "Editar",
          name: "Nome",
          type: "Tipo",
          country: "País",
          city: "Cidade",
          contactant: "Contatante",
          contactEmail: "E-mail de Contato",
          contactPhone: "Telefone de Contato",
          isActive: "Ativo",
          selectPlaceholder: "Selecionar...",
          cancel: "Cancelar",
          save: "Salvar",
          createHealthService: "Criar Serviço de Saúde",
          validation: { required: "Este campo é obrigatório" },
        },
      },
    },
  }),
}));

vi.mock("@/redux/services/countries/countriesService", () => ({
  useGetCountriesQuery: () => ({
    data: [{ value: "BRA", label: "Brasil" }],
    error: null,
  }),
}));

vi.mock("@/redux/services/select_options/selectOptionsService", () => ({
  useGetEnumSelectOptionsQuery: () => ({
    data: {
      health_service_types: [{ value: "Public", label: "Público" }],
    },
    error: null,
  }),
}));

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
}));

vi.mock("@/redux/services/admin/adminHealthServicesService", () => ({
  useCreateHealthServiceMutation: () => [
    mocks.create,
    { isLoading: false, error: null },
  ],
  useUpdateHealthServiceMutation: () => [
    mocks.update,
    { isLoading: false, error: null },
  ],
}));

// Fully populated record: empty optionals would be turned into null by
// emptyToNull and always count as "changed" (see bug report).
const initial: AdminHealthServiceTableResponse = {
  id: "hs-1",
  name: "Hospital Clemente Ferreira",
  type: "Public",
  country: "BRA",
  city: "Rio de Janeiro",
  contactant: "Dra. Marina",
  contact_email: "contato@hc.gov.br",
  contact_phone: "+55 21 2222-3333",
  is_active: true,
};

const flushAsync = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("AdminHealthServiceModal", () => {
  beforeEach(() => {
    mocks.create.mockReset();
    mocks.update.mockReset();
    mocks.create.mockReturnValue({ unwrap: () => Promise.resolve() });
    mocks.update.mockReturnValue({ unwrap: () => Promise.resolve() });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders create mode fields", () => {
    render(
      <AdminHealthServiceModal
        open
        onClose={() => {}}
        lang="pt"
        errorsDict={{}}
      />,
    );
    expect(screen.getByText("Novo Serviço de Saúde")).toBeTruthy();
    expect(screen.getByLabelText(/^nome/i)).toBeTruthy();
    expect(screen.getAllByRole("combobox").length).toBe(2);
    expect(screen.getByLabelText(/^cidade/i)).toBeTruthy();
    expect(screen.getByLabelText(/^contatante/i)).toBeTruthy();
    expect(screen.getByLabelText(/^e-mail de contato/i)).toBeTruthy();
    expect(screen.getByLabelText(/^telefone de contato/i)).toBeTruthy();
    expect(screen.getByLabelText(/^ativo/i)).toBeTruthy();
    expect(screen.getByText("Criar Serviço de Saúde")).toBeTruthy();
  });

  it("prefills values in edit mode", () => {
    render(
      <AdminHealthServiceModal
        open
        onClose={() => {}}
        lang="pt"
        initial={initial}
        errorsDict={{}}
      />,
    );
    expect(screen.getByText("Editar")).toBeTruthy();
    expect(
      (screen.getByLabelText(/^nome/i) as HTMLInputElement).value,
    ).toBe("Hospital Clemente Ferreira");
    const [typeTrigger, countryTrigger] = screen.getAllByRole("combobox");
    expect(typeTrigger.textContent).toContain("Público");
    expect(countryTrigger.textContent).toContain("Brasil");
    expect(
      (screen.getByLabelText(/^cidade/i) as HTMLInputElement).value,
    ).toBe("Rio de Janeiro");
    expect((screen.getByLabelText(/^ativo/i) as HTMLInputElement).checked).toBe(
      true,
    );
    expect(screen.getByText("Salvar")).toBeTruthy();
  });

  it("shows validation errors on empty submit and does not call create", async () => {
    const user = userEvent.setup();
    render(
      <AdminHealthServiceModal
        open
        onClose={() => {}}
        lang="pt"
        errorsDict={{}}
      />,
    );
    await user.click(screen.getByText("Criar Serviço de Saúde"));
    expect(
      (await screen.findAllByText("Este campo é obrigatório")).length,
    ).toBe(3);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("creates a health service with full payload and then closes", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminHealthServiceModal
        open
        onClose={onClose}
        lang="pt"
        errorsDict={{}}
      />,
    );

    await user.type(screen.getByLabelText(/^nome/i), "Hospital Clemente Ferreira");
    const [typeTrigger, countryTrigger] = screen.getAllByRole("combobox");
    await user.click(typeTrigger);
    await user.click(await screen.findByRole("option", { name: "Público" }));
    await user.click(countryTrigger);
    await user.click(await screen.findByRole("option", { name: "Brasil" }));
    await user.type(screen.getByLabelText(/^cidade/i), "Rio de Janeiro");
    await user.click(screen.getByLabelText(/^ativo/i));
    await user.click(screen.getByText("Criar Serviço de Saúde"));

    await waitFor(() => {
      expect(mocks.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Hospital Clemente Ferreira",
          type: "Public",
          country_code: "BRA",
          city: "Rio de Janeiro",
          is_active: true,
        }),
      );
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("updates only the changed name in edit mode", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AdminHealthServiceModal
        open
        onClose={onClose}
        lang="pt"
        initial={initial}
        errorsDict={{}}
      />,
    );

    const nameInput = screen.getByLabelText(/^nome/i) as HTMLInputElement;
    await user.clear(nameInput);
    await user.type(nameInput, "Novo Nome");
    await user.click(screen.getByText("Salvar"));

    await waitFor(() => {
      expect(mocks.update).toHaveBeenCalledWith({
        id: "hs-1",
        data: { name: "Novo Nome" },
      });
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("does not update on unchanged edit submit", async () => {
    const user = userEvent.setup();
    render(
      <AdminHealthServiceModal
        open
        onClose={() => {}}
        lang="pt"
        initial={initial}
        errorsDict={{}}
      />,
    );

    await user.click(screen.getByText("Salvar"));
    await flushAsync();

    expect(mocks.update).not.toHaveBeenCalled();
  });
});
