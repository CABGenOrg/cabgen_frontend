import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createColumnHelper, type ColumnDef } from "@tanstack/react-table";
import DataTable from "../DataTable";

vi.mock("@/providers/LanguageContext", () => ({
  useLanguage: () => "pt",
}));
vi.mock("@/i18n/getTranslateClient", () => ({
  getTranslateClient: () => ({
    dictionary: {
      General: {
        selectAll: "Selecionar tudo",
        selectRow: "Selecionar linha",
        pagination: {
          page: "Página {page} de {total}",
          previous: "Anterior",
          next: "Próximo",
        },
      },
    },
  }),
}));

// Mock virtualizer to avoid jsdom issues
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

interface SampleData {
  name: string;
  status: string;
}

const columnHelper = createColumnHelper<SampleData>();

const columns: ColumnDef<SampleData, any>[] = [
  columnHelper.accessor("name", { header: "Name", size: 150 }),
  columnHelper.accessor("status", { header: "Status", size: 120 }),
];

const sampleData: SampleData[] = [
  { name: "Sample 1", status: "done" },
  { name: "Sample 2", status: "running" },
  { name: "Sample 3", status: "pending" },
];

const baseProps = {
  columns,
  loading: false,
  emptyMessage: "No data",
  countLabel: "{count} items",
};

describe("DataTable - Rendering", () => {
  it("renders column headers", () => {
    render(<DataTable {...baseProps} data={sampleData} />);
    expect(screen.getByText("Name")).toBeTruthy();
    expect(screen.getByText("Status")).toBeTruthy();
  });

  it("renders data rows", () => {
    render(<DataTable {...baseProps} data={sampleData} />);
    expect(screen.getByText("Sample 1")).toBeTruthy();
    expect(screen.getByText("Sample 2")).toBeTruthy();
    expect(screen.getByText("Sample 3")).toBeTruthy();
  });

  it("renders empty state when no data", () => {
    render(<DataTable {...baseProps} data={[]} emptyTitle="Empty table" />);
    expect(screen.getByText("Empty table")).toBeTruthy();
  });

  it("renders error state when error and no rows", () => {
    render(
      <DataTable
        {...baseProps}
        data={[]}
        error="Something went wrong"
        errorTitle="Error"
        errorDescription="Failed to load"
      />,
    );
    expect(screen.getByText("Error")).toBeTruthy();
    expect(screen.getByText("Failed to load")).toBeTruthy();
  });

  it("renders loading state", () => {
    const { container } = render(<DataTable {...baseProps} data={[]} loading />);
    const skeletons = container.querySelectorAll(".animate-pulse");
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it("uses singular countLabel when exactly 1 row is rendered", () => {
    const { rerender } = render(
      <DataTable
        {...baseProps}
        countLabel="{count} items"
        countLabelSingular="{count} item"
        data={[sampleData[0]]}
      />,
    );
    expect(screen.getByText("1 item")).toBeTruthy();

    rerender(
      <DataTable
        {...baseProps}
        countLabel="{count} items"
        countLabelSingular="{count} item"
        data={sampleData}
      />,
    );
    expect(screen.getByText("3 items")).toBeTruthy();
  });
});

describe("DataTable - Pagination", () => {
  const paginationProps = {
    ...baseProps,
    data: sampleData,
    page: 1,
    totalPages: 5,
  };

  it("renders pagination when totalPages > 1", () => {
    render(<DataTable {...paginationProps} onPageChange={() => {}} />);
    expect(screen.getByLabelText(/anterior/i)).toBeTruthy();
    expect(screen.getByLabelText(/próximo/i)).toBeTruthy();
  });

  it("disables previous button on first page", () => {
    render(<DataTable {...paginationProps} page={1} onPageChange={() => {}} />);
    const prevButton = screen.getByLabelText(/anterior/i) as HTMLButtonElement;
    expect(prevButton.disabled).toBe(true);
  });

  it("disables next button on last page", () => {
    render(
      <DataTable {...paginationProps} page={5} totalPages={5} onPageChange={() => {}} />,
    );
    const nextButton = screen.getByLabelText(/próximo/i) as HTMLButtonElement;
    expect(nextButton.disabled).toBe(true);
  });

  it("calls onPageChange when clicking next", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<DataTable {...paginationProps} page={1} totalPages={5} onPageChange={onPageChange} />);
    await user.click(screen.getByLabelText(/próximo/i));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("calls onPageChange when clicking previous", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<DataTable {...paginationProps} page={3} totalPages={5} onPageChange={onPageChange} />);
    await user.click(screen.getByLabelText(/anterior/i));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("resets table scrollTop to 0 when page changes", () => {
    const { container, rerender } = render(
      <DataTable {...paginationProps} page={1} onPageChange={() => {}} />,
    );
    const scrollContainer = container.querySelector(".overflow-auto") as HTMLElement;
    scrollContainer.scrollTop = 240;

    rerender(
      <DataTable {...paginationProps} page={2} onPageChange={() => {}} />,
    );
    expect(scrollContainer.scrollTop).toBe(0);
  });
});

describe("DataTable - Row Selection", () => {
  const selectionProps = {
    ...baseProps,
    data: sampleData,
    enableRowSelection: true,
    rowSelection: {},
    onRowSelectionChange: () => {},
  };

  it("renders select-all checkbox when selection enabled", () => {
    render(<DataTable {...selectionProps} />);
    expect(screen.getByLabelText("Selecionar tudo")).toBeTruthy();
  });

  it("renders row checkboxes when selection enabled", () => {
    render(<DataTable {...selectionProps} />);
    expect(screen.getAllByLabelText("Selecionar linha")).toHaveLength(3);
  });

  it("does not render checkboxes when selection disabled", () => {
    render(<DataTable {...baseProps} data={sampleData} />);
    expect(screen.queryByLabelText("Selecionar tudo")).toBeNull();
  });

  it("disables row checkbox when enableRowSelection function returns false", () => {
    render(
      <DataTable
        {...baseProps}
        data={sampleData}
        enableRowSelection={(row) => row.original.status === "done"}
        rowSelection={{}}
        onRowSelectionChange={() => {}}
      />,
    );
    const checkboxes = screen.getAllByLabelText("Selecionar linha") as HTMLButtonElement[];
    expect(checkboxes[0].disabled).toBe(false);
    expect(checkboxes[1].disabled).toBe(true);
    expect(checkboxes[2].disabled).toBe(true);
  });

  it("disables checkboxes when maxSelection reached", () => {
    render(
      <DataTable
        {...baseProps}
        data={sampleData}
        enableRowSelection
        rowSelection={{ 0: true, 1: true }}
        onRowSelectionChange={() => {}}
        maxSelection={2}
      />,
    );
    const checkboxes = screen.getAllByLabelText("Selecionar linha") as HTMLButtonElement[];
    expect(checkboxes[2].disabled).toBe(true);
  });
});

describe("DataTable - Sorting", () => {
  it("sorts column on header click", async () => {
    const user = userEvent.setup();
    render(<DataTable {...baseProps} data={sampleData} />);

    const nameButton = screen.getByText("Name");
    await user.click(nameButton);

    const th = nameButton.closest("th");
    expect(th).toBeTruthy();
    expect(th?.getAttribute("aria-sort")).toBe("ascending");
  });

  it("cycles through asc, desc, none", async () => {
    const user = userEvent.setup();
    render(<DataTable {...baseProps} data={sampleData} />);

    const nameButton = screen.getByText("Name");
    const th = nameButton.closest("th");
    expect(th).toBeTruthy();

    await user.click(nameButton);
    expect(th?.getAttribute("aria-sort")).toBe("ascending");

    await user.click(nameButton);
    expect(th?.getAttribute("aria-sort")).toBe("descending");

    await user.click(nameButton);
    expect(th?.getAttribute("aria-sort")).toBe("none");
  });
});

describe("DataTable - Accessibility", () => {
  it("has aria-label on select-all checkbox", () => {
    render(
      <DataTable
        {...baseProps}
        data={sampleData}
        enableRowSelection
        rowSelection={{}}
        onRowSelectionChange={() => {}}
      />,
    );
    expect(screen.getByLabelText("Selecionar tudo")).toBeTruthy();
  });

  it("has aria-label on row checkboxes", () => {
    render(
      <DataTable
        {...baseProps}
        data={sampleData}
        enableRowSelection
        rowSelection={{}}
        onRowSelectionChange={() => {}}
      />,
    );
    expect(screen.getAllByLabelText("Selecionar linha")).toHaveLength(3);
  });
});
