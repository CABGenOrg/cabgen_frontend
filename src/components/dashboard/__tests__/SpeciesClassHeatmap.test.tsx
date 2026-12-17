import "@testing-library/jest-dom";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import SpeciesClassHeatmap from "../SpeciesClassHeatmap";

const classLabels = {
  carbapenemases: "Carbapenemases",
  oxa51_like: "OXA-51-like",
  fluoroquinolones: "Fluoroquinolonas",
  sulfonamides: "Sulfonamidas",
  aminoglycosides: "Aminoglicosídeos",
  esbl: "ESBL",
};

describe("SpeciesClassHeatmap", () => {
  it("renders species rows, class headers and percentage/ratio cells", () => {
    render(
      <SpeciesClassHeatmap
        title="Matriz Espécie × Classe"
        description="Percentual por espécie"
        speciesHeader="Espécie"
        samplesShort="amostras"
        classLabels={classLabels}
        rows={[
          {
            species: "Klebsiella pneumoniae",
            total: 4,
            cells: [
              { resistanceClass: "carbapenemases", positive: 3, percentage: 75 },
              { resistanceClass: "oxa51_like", positive: 0, percentage: 0 },
              { resistanceClass: "fluoroquinolones", positive: 2, percentage: 50 },
              { resistanceClass: "sulfonamides", positive: 1, percentage: 25 },
              { resistanceClass: "aminoglycosides", positive: 4, percentage: 100 },
              { resistanceClass: "esbl", positive: 4, percentage: 100 },
            ],
          },
        ]}
      />,
    );

    expect(screen.getByText("Matriz Espécie × Classe")).toBeInTheDocument();
    expect(screen.getByText("Klebsiella pneumoniae")).toBeInTheDocument();
    expect(screen.getByText("75%")).toBeInTheDocument();
    expect(screen.getByText("3/4")).toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();
  });
});
