"use client";

import React, { useMemo, useState } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { Globe, MapPin } from "lucide-react";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import brStatesTopo from "@/data/br-states.topo.json";
import { findStateByIbgeCode } from "@/lib/dashboard/brazilStates";
import type { StateDatum } from "@/lib/dashboard/types";

interface BrazilStatesMapLabels {
  title: string;
  description: string;
  ariaLabel: string;
  rankingTitle: string;
  outsideBrazil: string;
  noStateSamples: string;
  selectedTitle: string;
  selectHint: string;
  samplesLabel: string;
  carbapenemaseRate: string;
  topSpecies: string;
  topCarbapenemase: string;
  none: string;
  legendLow: string;
  legendHigh: string;
}

interface BrazilStatesMapProps {
  states: StateDatum[];
  outsideBrazil: number;
  labels: BrazilStatesMapLabels;
}

const MAP_WIDTH = 540;
const MAP_HEIGHT = 520;

const BrazilStatesMap: React.FC<BrazilStatesMapProps> = ({
  states,
  outsideBrazil,
  labels,
}) => {
  const [selectedCode, setSelectedCode] = useState<string | null>(
    states[0]?.ibgeCode ?? null,
  );

  const { features, projection, pathGenerator } = useMemo(() => {
    const topology = brStatesTopo as unknown as Topology;
    const bruf = topology.objects.BRUF as GeometryCollection<{
      codarea?: string;
    }>;
    const collection = feature(topology, bruf);
    const proj = geoMercator().fitExtent(
      [
        [14, 14],
        [MAP_WIDTH - 14, MAP_HEIGHT - 14],
      ],
      collection,
    );
    return {
      features: collection.features,
      projection: proj,
      pathGenerator: geoPath(proj),
    };
  }, []);

  const stateMap = useMemo(
    () => new Map(states.map((s) => [s.ibgeCode, s])),
    [states],
  );

  const maxCount = useMemo(
    () => Math.max(...states.map((s) => s.count), 0),
    [states],
  );

  const selectedState =
    states.find((s) => s.ibgeCode === selectedCode) ?? states[0] ?? null;

  const getBubbleRadius = (count: number) =>
    maxCount > 0 ? 9 + Math.sqrt(count / maxCount) * 19 : 10;

  return (
    <div className="bg-card rounded-lg shadow-md border border-border p-5 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            {labels.title}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {labels.description}
          </p>
        </div>
        {outsideBrazil > 0 && (
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1.5 text-xs font-medium text-foreground shrink-0">
            <Globe className="w-3.5 h-3.5 text-cabgen-200 dark:text-cabgen-300" />
            <span>
              {labels.outsideBrazil}:{" "}
              <strong className="tabular-nums">{outsideBrazil}</strong>
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        <div className="lg:col-span-3 flex flex-col items-center">
          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            role="img"
            aria-label={labels.ariaLabel}
            className="w-full max-w-[540px] h-auto select-none"
          >
            <g>
              {features.map((feat) => {
                const codarea = String(feat.properties?.codarea ?? "");
                const meta = findStateByIbgeCode(codarea);
                const datum = stateMap.get(codarea);
                const isSelected = selectedState?.ibgeCode === codarea;
                const d = pathGenerator(feat) ?? "";

                const fill = datum
                  ? `rgba(52, 178, 144, ${0.18 + (maxCount > 0 ? (datum.count / maxCount) * 0.42 : 0)})`
                  : "hsl(var(--muted))";

                return (
                  <path
                    key={codarea}
                    d={d}
                    fill={fill}
                    stroke={
                      isSelected ? "#0A6354" : "hsl(var(--border))"
                    }
                    strokeWidth={isSelected ? 1.8 : 0.9}
                    className={
                      datum
                        ? "cursor-pointer transition-colors hover:opacity-90"
                        : undefined
                    }
                    onClick={
                      datum ? () => setSelectedCode(codarea) : undefined
                    }
                  >
                    {meta && (
                      <title>
                        {`${meta.name} (${meta.uf}): ${datum?.count ?? 0}`}
                      </title>
                    )}
                  </path>
                );
              })}
            </g>

            <g>
              {states.map((s) => {
                const coords = projection([s.lon, s.lat]);
                if (!coords) return null;
                const [cx, cy] = coords;
                const r = getBubbleRadius(s.count);
                const isSelected = selectedState?.ibgeCode === s.ibgeCode;
                const ariaLabel = `${s.name} (${s.uf}): ${s.count} ${labels.samplesLabel}`;

                return (
                  <g
                    key={s.ibgeCode}
                    role="button"
                    tabIndex={0}
                    aria-label={ariaLabel}
                    aria-pressed={isSelected}
                    className="cursor-pointer focus:outline-none"
                    onClick={() => setSelectedCode(s.ibgeCode)}
                    onFocus={() => setSelectedCode(s.ibgeCode)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedCode(s.ibgeCode);
                      }
                    }}
                  >
                    <title>{ariaLabel}</title>
                    {isSelected && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={r + 4}
                        fill="none"
                        stroke="#34B290"
                        strokeWidth={2}
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill={isSelected ? "#064A3E" : "#0A6354"}
                      fillOpacity={0.88}
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                    {r >= 13 && (
                      <text
                        x={cx}
                        y={cy}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#ffffff"
                        fontSize={11}
                        fontWeight={700}
                        className="pointer-events-none"
                      >
                        {s.count}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>

          <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cabgen-200 inline-block" />
              {labels.legendLow}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-cabgen-200 inline-block" />
              {labels.legendHigh}
            </span>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
              <MapPin className="w-3.5 h-3.5 text-cabgen-200 dark:text-cabgen-300" />
              <span>{labels.selectedTitle}</span>
            </div>
            {selectedState ? (
              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold text-foreground">
                    {selectedState.name} ({selectedState.uf})
                  </h3>
                  <span className="text-lg font-bold tabular-nums text-cabgen-200 dark:text-cabgen-300">
                    {selectedState.count}
                  </span>
                </div>
                <dl className="grid grid-cols-1 gap-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">
                      {labels.carbapenemaseRate}
                    </dt>
                    <dd className="font-semibold tabular-nums text-foreground">
                      {selectedState.carbapenemasePct}%
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">
                      {labels.topSpecies}
                    </dt>
                    <dd className="font-medium italic text-foreground text-right truncate">
                      {selectedState.topSpecies ?? labels.none}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">
                      {labels.topCarbapenemase}
                    </dt>
                    <dd className="font-medium text-foreground text-right">
                      {selectedState.topCarbapenemase ?? labels.none}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {labels.selectHint}
              </p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground mb-2">
              {labels.rankingTitle}
            </h3>
            {states.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {labels.noStateSamples}
              </p>
            ) : (
              <ul className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                {states.map((s) => {
                  const isSelected = selectedState?.ibgeCode === s.ibgeCode;
                  return (
                    <li key={s.ibgeCode}>
                      <button
                        type="button"
                        onClick={() => setSelectedCode(s.ibgeCode)}
                        className={`w-full flex items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors border ${
                          isSelected
                            ? "border-cabgen-200 bg-cabgen-100/15 font-medium"
                            : "border-transparent hover:bg-muted/60"
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="inline-flex items-center justify-center w-7 h-6 rounded bg-muted text-xs font-bold text-foreground shrink-0">
                            {s.uf}
                          </span>
                          <span className="truncate text-foreground">
                            {s.name}
                          </span>
                        </span>
                        <span className="flex items-center gap-2 shrink-0 text-xs tabular-nums">
                          <span className="text-muted-foreground">
                            {s.carbapenemasePct}%
                          </span>
                          <span className="font-semibold text-foreground">
                            {s.count}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrazilStatesMap;
