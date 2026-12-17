"use client";

import React, { useMemo, useState } from "react";
import type {
  CountDatum,
  DashboardSampleRow,
  GeneDatum,
  MlstDatum,
  PlasmidDatum,
  ResistanceClass,
  SpeciesStateDatum,
} from "@/lib/dashboard/types";
import { CatalogPagination, CatalogToolbar } from "./catalog/CatalogControls";
import { filterAndSortCatalogRows, sliceCatalogPage } from "./catalog/catalogSort";
import CatalogTableBody from "./catalog/CatalogTableBody";
import type {
  CatalogTab,
  DashboardCatalogLabels,
  SampleSortField,
  SortDir,
  SortField,
} from "./catalog/catalogTypes";
import { filterAndSortSampleRows } from "./catalog/sampleFilterSort";
import SamplesTableView from "./catalog/SamplesTableView";

export type { CatalogTab, DashboardCatalogLabels };

interface DashboardCatalogTableProps {
  species: CountDatum[];
  totalSamples: number;
  genes: GeneDatum[];
  mlst: MlstDatum[];
  plasmids: PlasmidDatum[];
  speciesByState: SpeciesStateDatum[];
  sampleRows: DashboardSampleRow[];
  classLabels: Record<ResistanceClass, string>;
  outsideBrazilLabel: string;
  labels: DashboardCatalogLabels;
}

const PAGE_SIZE = 50;

const DashboardCatalogTable: React.FC<DashboardCatalogTableProps> = ({
  species,
  totalSamples,
  genes,
  mlst,
  plasmids,
  speciesByState,
  sampleRows,
  classLabels,
  outsideBrazilLabel,
  labels,
}) => {
  const [activeTab, setActiveTab] = useState<CatalogTab>("samples");
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("count");
  const [sampleSortField, setSampleSortField] = useState<SampleSortField>("year");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);

  const tabCounts: Record<CatalogTab, number> = {
    species: species.length,
    samples: sampleRows.length,
    speciesByState: speciesByState.length,
    genes: genes.length,
    mlst: mlst.length,
    plasmids: plasmids.length,
  };

  const handleTabChange = (tab: CatalogTab) => {
    setActiveTab(tab);
    setPage(1);
    setSortField("count");
    setSampleSortField("year");
    setSortDir("desc");
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleSort = (field: SortField) => {
    setSortDir((p) => (sortField === field ? (p === "asc" ? "desc" : "asc") : field === "count" ? "desc" : "asc"));
    setSortField(field);
    setPage(1);
  };

  const handleSampleSort = (field: SampleSortField) => {
    setSortDir((p) => (sampleSortField === field ? (p === "asc" ? "desc" : "asc") : field === "year" ? "desc" : "asc"));
    setSampleSortField(field);
    setPage(1);
  };

  const sortedSamples = useMemo(
    () =>
      activeTab === "samples"
        ? filterAndSortSampleRows(sampleRows, search, sampleSortField, sortDir, classLabels, outsideBrazilLabel)
        : [],
    [activeTab, sampleRows, search, sampleSortField, sortDir, classLabels, outsideBrazilLabel],
  );

  const sortedCatalog = useMemo(
    () =>
      activeTab === "samples"
        ? null
        : filterAndSortCatalogRows({
            activeTab,
            query: search,
            sortField,
            sortDir,
            species,
            genes,
            mlst,
            plasmids,
            speciesByState,
            classLabels,
            outsideBrazilLabel,
          }),
    [activeTab, search, sortField, sortDir, species, genes, mlst, plasmids, speciesByState, classLabels, outsideBrazilLabel],
  );

  const totalItems = activeTab === "samples" ? sortedSamples.length : (sortedCatalog?.rows.length ?? 0);
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;

  return (
    <div className="bg-card rounded-lg shadow-md border border-border p-5 animate-fade-in-up">
      <CatalogToolbar
        title={labels.title}
        description={labels.description}
        search={search}
        searchPlaceholder={activeTab === "samples" ? labels.samplesSearchPlaceholder : labels.searchPlaceholder}
        clearSearch={labels.clearSearch}
        activeTab={activeTab}
        tabLabels={labels.tabs}
        tabCounts={tabCounts}
        onSearchChange={handleSearchChange}
        onTabChange={handleTabChange}
      />
      {activeTab === "samples" ? (
        <SamplesTableView
          rows={sortedSamples.slice(startIdx, startIdx + PAGE_SIZE)}
          sortField={sampleSortField}
          sortDir={sortDir}
          onSort={handleSampleSort}
          classLabels={classLabels}
          outsideBrazilLabel={outsideBrazilLabel}
          labels={labels}
        />
      ) : (
        sortedCatalog && (
          <CatalogTableBody
            slice={sliceCatalogPage(sortedCatalog, startIdx, startIdx + PAGE_SIZE)}
            totalSamples={totalSamples}
            sortField={sortField}
            sortDir={sortDir}
            onSort={handleSort}
            classLabels={classLabels}
            outsideBrazilLabel={outsideBrazilLabel}
            labels={labels}
          />
        )
      )}
      <CatalogPagination
        rangeStart={totalItems === 0 ? 0 : startIdx + 1}
        rangeEnd={Math.min(startIdx + PAGE_SIZE, totalItems)}
        totalItems={totalItems}
        safePage={safePage}
        totalPages={totalPages}
        labels={labels.pagination}
        onPageChange={setPage}
      />
    </div>
  );
};

export default DashboardCatalogTable;
