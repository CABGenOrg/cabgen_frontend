import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import AdminHealthServiceViewModal from "../AdminHealthServiceViewModal";
import type { AdminHealthServiceTableResponse } from "@/redux/services/admin/adminHealthServicesService";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));

vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      close: "Fechar",
      Account: {
        option: { healthService: { other: "Outro" } },
        admin: {
          viewHealthService: "Visualizar Serviço de Saúde",
          name: "Nome",
          type: "Tipo",
          country: "País",
          city: "Cidade",
          contactant: "Contatante",
          contactEmail: "E-mail de Contato",
          contactPhone: "Telefone de Contato",
          isActive: "Ativo",
          healthServiceTypeValues: { Public: "Público", Private: "Privado" },
          activeValues: { yes: "Sim", no: "Não" },
        },
      },
    },
  }),
}));

const healthService: AdminHealthServiceTableResponse = {
  id: "hs-1",
  name: "Hospital Clemente Ferreira",
  type: "Public",
  country: "Brasil",
  city: "Rio de Janeiro",
  contactant: "Dra. Marina",
  contact_email: "contato@hc.gov.br",
  contact_phone: "+55 21 2222-3333",
  is_active: true,
};

describe("AdminHealthServiceViewModal", () => {
  it("renders the entity fields when open", () => {
    render(
      <AdminHealthServiceViewModal
        open
        onClose={() => {}}
        healthService={healthService}
      />,
    );
    expect(screen.getByText("Hospital Clemente Ferreira")).toBeTruthy();
    expect(screen.getByText("Tipo")).toBeTruthy();
    expect(screen.getByText("Público")).toBeTruthy();
    expect(screen.getByText("País")).toBeTruthy();
    expect(screen.getByText("Brasil")).toBeTruthy();
    expect(screen.getByText("Cidade")).toBeTruthy();
    expect(screen.getByText("Rio de Janeiro")).toBeTruthy();
    expect(screen.getByText("Contatante")).toBeTruthy();
    expect(screen.getByText("Dra. Marina")).toBeTruthy();
    expect(screen.getByText("E-mail de Contato")).toBeTruthy();
    expect(screen.getByText("contato@hc.gov.br")).toBeTruthy();
    expect(screen.getByText("Telefone de Contato")).toBeTruthy();
    expect(screen.getByText("+55 21 2222-3333")).toBeTruthy();
    expect(screen.getByText("Ativo")).toBeTruthy();
    expect(screen.getByText("Sim")).toBeTruthy();
  });

  it("renders nothing when closed", () => {
    render(
      <AdminHealthServiceViewModal
        open={false}
        onClose={() => {}}
        healthService={healthService}
      />,
    );
    expect(screen.queryByText("Hospital Clemente Ferreira")).toBeNull();
  });

  it("maps the other-name placeholder, inactive value and empty fields", () => {
    render(
      <AdminHealthServiceViewModal
        open
        onClose={() => {}}
        healthService={{
          ...healthService,
          name: "option.healthService.other",
          type: "Private",
          country: "Argentina",
          city: "",
          contactant: "",
          contact_email: "",
          contact_phone: "",
          is_active: false,
        }}
      />,
    );
    expect(screen.getByText("Outro")).toBeTruthy();
    expect(screen.getByText("Privado")).toBeTruthy();
    expect(screen.getByText("Argentina")).toBeTruthy();
    expect(screen.getByText("Não")).toBeTruthy();
    expect(screen.getAllByText("-").length).toBe(4);
  });
});
