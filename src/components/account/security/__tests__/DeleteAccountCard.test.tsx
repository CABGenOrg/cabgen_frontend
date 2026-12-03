import "@testing-library/jest-dom";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DeleteAccountCard from "../DeleteAccountCard";

vi.mock("@/providers/LanguageContext", () => ({ useLanguage: () => "pt" }));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: { close: "Fechar" },
  }),
}));

const mocks = vi.hoisted(() => ({
  deleteProfile: vi.fn(),
  state: { isLoading: false, error: null as unknown },
}));

vi.mock("@/redux/services/users/usersService", () => ({
  useDeleteProfileMutation: () => [mocks.deleteProfile, mocks.state],
}));

const dict = {
  deleteAccount: "Excluir Conta",
  deleteAccountDescription:
    "Excluir permanentemente sua conta e todos os dados associados.",
  deleteConfirm: "Tem certeza? Esta ação não pode ser desfeita.",
  deleteNetworkImportanceTitle: "Suas amostras e análises são essenciais",
  deleteNetworkImportance:
    "As amostras e análises que você compartilha são essenciais para a vigilância.",
  deleteNetworkBlocked:
    "Sua conta faz parte da Rede Genômica. Para excluir sua conta, entre em contato com um administrador.",
  contact: "Contato",
  cancel: "Cancelar",
  delete: "Excluir",
};

const openModal = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole("button", { name: "Excluir Conta" }));
};

describe("DeleteAccountCard", () => {
  beforeEach(() => {
    mocks.deleteProfile.mockReset();
    // component calls deleteProfile(...).unwrap(): mock must return an
    // object with unwrap, not a Promise (mockResolvedValue would break .unwrap)
    mocks.deleteProfile.mockImplementation(() => ({
      unwrap: () => Promise.resolve(),
    }));
    mocks.state.isLoading = false;
    mocks.state.error = null;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders card with modal closed", () => {
    render(<DeleteAccountCard isNetworkMember={false} dict={dict} errorsDict={{}} />);
    expect(screen.getByRole("heading", { name: "Excluir Conta" })).toBeTruthy();
    expect(screen.getByText(dict.deleteAccountDescription)).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens confirm modal and closes on cancel", async () => {
    const user = userEvent.setup();
    render(<DeleteAccountCard isNetworkMember={false} dict={dict} errorsDict={{}} />);
    await openModal(user);
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByText(dict.deleteConfirm)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("calls deleteProfile on confirm for non-members", async () => {
    const user = userEvent.setup();
    render(<DeleteAccountCard isNetworkMember={false} dict={dict} errorsDict={{}} />);
    await openModal(user);
    await user.click(screen.getByRole("button", { name: "Excluir" }));
    // shortcut: redirect via window.location.href="/" is not assertable, jsdom
    // cannot navigate; deleteProfile call is the contract
    await waitFor(() => expect(mocks.deleteProfile).toHaveBeenCalled());
  });

  it("blocks deletion for network members", async () => {
    const user = userEvent.setup();
    render(<DeleteAccountCard isNetworkMember={true} dict={dict} errorsDict={{}} />);
    await openModal(user);
    expect(screen.getByText(dict.deleteNetworkBlocked)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Contato" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Excluir" })).toBeNull();
  });

  it("shows api error from errorsDict inside modal", async () => {
    const user = userEvent.setup();
    mocks.state.error = "internalServer";
    render(
      <DeleteAccountCard
        isNetworkMember={false}
        dict={dict}
        errorsDict={{ internalServer: "Erro interno" }}
      />,
    );
    await openModal(user);
    expect(screen.getByRole("alert")).toHaveTextContent("Erro interno");
  });
});
