import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AccountMyAccount from "../AccountMyAccount";
import type { UserResponse } from "@/redux/services/users/usersService";

// jsdom polyfills for Radix Select
window.HTMLElement.prototype.hasPointerCapture = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();
window.HTMLElement.prototype.scrollIntoView = vi.fn();

const mocks = vi.hoisted(() => ({
  lang: "pt",
  profile: null as UserResponse | null,
  profileState: {
    isLoading: false,
    error: null as unknown,
    refetch: vi.fn(),
  },
  update: vi.fn(),
  updateState: { isLoading: false, error: null as unknown },
  replace: vi.fn(),
  setLocaleCookie: vi.fn(),
  toast: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => mocks.lang,
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      Account: {
        myAccount: {
          title: "Minha conta",
          editProfile: "Editar perfil",
          email: "E-mail",
          role: "Função",
          network: "Faz parte da rede",
          name: "Nome",
          username: "Usuário",
          country: "País",
          institution: "Instituição",
          position: "Cargo",
          interest: "Interesse",
          language: "Idioma",
          selectPlaceholder: "Selecione",
          save: "Salvar",
          saveSuccess: "Perfil salvo com sucesso",
          roleAdmin: "Administrador",
          roleCollaborator: "Colaborador",
        },
        admin: { activeValues: { yes: "Sim", no: "Não" } },
      },
      Errors: {
        loadErrorTitle: "Erro ao carregar",
        loadErrorDescription: "Falha ao carregar seu perfil",
        retry: "Tentar novamente",
        internalServer: "Erro interno do servidor",
      },
    },
  }),
}));

vi.mock("@/utils/cookies", () => ({
  setLocaleCookie: mocks.setLocaleCookie,
}));

vi.mock("@/hooks/use-toast", () => ({
  toast: mocks.toast,
}));

vi.mock("@/redux/services/countries/countriesService", () => ({
  useGetCountriesQuery: () => ({
    data: [
      { value: "USA", label: "Estados Unidos" },
      { value: "BRA", label: "Brasil" },
    ],
    error: null,
  }),
}));

vi.mock("@/redux/services/select_options/selectOptionsService", () => ({
  useGetEnumSelectOptionsQuery: () => ({
    data: {
      languages: [
        { value: "pt", label: "Português" },
        { value: "en", label: "Inglês" },
      ],
    },
    error: null,
  }),
}));

vi.mock("@/redux/services/users/usersService", () => ({
  useGetProfileQuery: () => ({
    data: mocks.profile,
    isLoading: mocks.profileState.isLoading,
    error: mocks.profileState.error,
    refetch: mocks.profileState.refetch,
  }),
  useUpdateProfileMutation: () => [mocks.update, mocks.updateState],
}));

const baseProfile: UserResponse = {
  name: "Ana Paula",
  username: "ana",
  email: "ana@fiocruz.br",
  country_code: "BRA",
  country: "Brasil",
  is_part_of_network: true,
  user_role: "Admin",
  interest: "Genômica",
  role: "Pesquisadora",
  institution: "Fiocruz",
  language: "pt",
};

describe("AccountMyAccount", () => {
  beforeEach(() => {
    mocks.lang = "pt";
    mocks.profile = { ...baseProfile };
    mocks.profileState.isLoading = false;
    mocks.profileState.error = null;
    mocks.profileState.refetch.mockReset();
    mocks.update.mockReset();
    // component calls updateProfile(...).unwrap() directly: mock must return
    // an object with unwrap, not a Promise (mockResolvedValue would break .unwrap)
    mocks.update.mockImplementation(() => ({
      unwrap: () => Promise.resolve(),
    }));
    mocks.updateState.isLoading = false;
    mocks.updateState.error = null;
    mocks.replace.mockClear();
    mocks.setLocaleCookie.mockClear();
    mocks.toast.mockClear();
  });

  it("renders loading state while profile is loading", () => {
    mocks.profileState.isLoading = true;
    render(<AccountMyAccount />);
    expect(screen.getByRole("status")).toBeTruthy();
    expect(screen.queryByText("Minha conta")).toBeNull();
  });

  it("renders error state and retries refetch on retry click", async () => {
    mocks.profileState.error = new Error("boom");
    const user = userEvent.setup();
    render(<AccountMyAccount />);
    expect(screen.getByText("Erro ao carregar")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(mocks.profileState.refetch).toHaveBeenCalledTimes(1);
  });

  it("renders profile summary with admin badge and network status", () => {
    render(<AccountMyAccount />);
    expect(screen.getByText("ana@fiocruz.br")).toBeTruthy();
    expect(screen.getByText("Administrador")).toBeTruthy();
    expect(screen.getByText("Sim")).toBeTruthy();
  });

  it("renders collaborator badge and no-network status", () => {
    mocks.profile = {
      ...baseProfile,
      user_role: "Collaborator",
      is_part_of_network: false,
    };
    render(<AccountMyAccount />);
    expect(screen.getByText("Colaborador")).toBeTruthy();
    expect(screen.getByText("Não")).toBeTruthy();
  });

  it("prefills form fields with profile values", () => {
    render(<AccountMyAccount />);
    expect(
      (screen.getByLabelText(/^nome/i) as HTMLInputElement).value,
    ).toBe("Ana Paula");
    expect(
      (screen.getByLabelText(/^usuário/i) as HTMLInputElement).value,
    ).toBe("ana");
    expect(
      (screen.getByLabelText(/^instituição/i) as HTMLInputElement).value,
    ).toBe("Fiocruz");
    const [countryTrigger, languageTrigger] = screen.getAllByRole("combobox");
    expect(countryTrigger).toHaveTextContent("Brasil");
    expect(languageTrigger).toHaveTextContent("Português");
  });

  it("does not call update when nothing changed", async () => {
    const user = userEvent.setup();
    render(<AccountMyAccount />);
    await user.click(screen.getByText("Salvar"));
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("updates only changed fields and toasts success", async () => {
    const user = userEvent.setup();
    render(<AccountMyAccount />);

    const nameInput = screen.getByLabelText(/^nome/i) as HTMLInputElement;
    await user.clear(nameInput);
    await user.type(nameInput, "Ana Maria");
    await user.click(screen.getByText("Salvar"));

    await waitFor(() => {
      expect(mocks.update).toHaveBeenCalledWith({ name: "Ana Maria" });
    });
    await waitFor(() => {
      expect(mocks.toast).toHaveBeenCalledWith({
        description: "Perfil salvo com sucesso",
      });
    });
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(mocks.setLocaleCookie).not.toHaveBeenCalled();
  });

  it("sets locale cookie and routes with prefix on language change", async () => {
    const user = userEvent.setup();
    render(<AccountMyAccount />);

    const [, languageTrigger] = screen.getAllByRole("combobox");
    await user.click(languageTrigger);
    await user.click(await screen.findByRole("option", { name: "Inglês" }));
    await user.click(screen.getByText("Salvar"));

    await waitFor(() => {
      expect(mocks.update).toHaveBeenCalledWith({ language: "en" });
    });
    expect(mocks.setLocaleCookie).toHaveBeenCalledWith("en");
    expect(mocks.replace).toHaveBeenCalledWith("/en/account/my-account");
    expect(mocks.toast).not.toHaveBeenCalled();
  });

  it("routes without prefix when switching back to default locale", async () => {
    mocks.lang = "en";
    mocks.profile = { ...baseProfile, language: "en" };
    const user = userEvent.setup();
    render(<AccountMyAccount />);

    const [, languageTrigger] = screen.getAllByRole("combobox");
    await user.click(languageTrigger);
    await user.click(await screen.findByRole("option", { name: "Português" }));
    await user.click(screen.getByText("Salvar"));

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith("/account/my-account");
    });
    expect(mocks.setLocaleCookie).toHaveBeenCalledWith("pt");
    expect(mocks.toast).not.toHaveBeenCalled();
  });

  it("shows formatted update error message", () => {
    mocks.updateState.error = "internalServer";
    render(<AccountMyAccount />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Erro interno do servidor",
    );
  });
});
