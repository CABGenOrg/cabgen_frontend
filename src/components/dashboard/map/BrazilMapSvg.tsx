"use client";

import React, { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import brStatesTopo from "@/data/br-states.topo.json";
import { findStateByIbgeCode } from "@/lib/dashboard/brazilStates";
import type { StateDatum } from "@/lib/dashboard/types";

interface BrazilMapSvgProps {
  states: StateDatum[];
  selectedState: StateDatum | null;
  onSelectState: (ibgeCode: string) => void;
  ariaLabel: string;
  samplesLabel: string;
  legendLow: string;
  legendHigh: string;
}

const MAP_WIDTH = 540;
const MAP_HEIGHT = 520;

const BrazilMapSvg: React.FC<BrazilMapSvgProps> = ({
  states,
  selectedState,
  onSelectState,
  ariaLabel,
  samplesLabel,
  legendLow,
  legendHigh,
}) => {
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

  const getBubbleRadius = (count: number) =>
    maxCount > 0 ? 9 + Math.sqrt(count / maxCount) * 19 : 10;

  return (
    <div className="lg:col-span-7 flex flex-col items-center">
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        role="img"
        aria-label={ariaLabel}
        className="w-full max-w-[660px] h-auto select-none"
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
                stroke={isSelected ? "#0A6354" : "hsl(var(--border))"}
                strokeWidth={isSelected ? 1.8 : 0.9}
                className={
                  datum
                    ? "cursor-pointer transition-colors hover:opacity-90"
                    : undefined
                }
                onClick={datum ? () => onSelectState(codarea) : undefined}
              >
                {meta && (
                  <title>{`${meta.name} (${meta.uf}): ${datum?.count ?? 0}`}</title>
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
            const label = `${s.name} (${s.uf}): ${s.count} ${samplesLabel}`;

            return (
              <g
                key={s.ibgeCode}
                role="button"
                tabIndex={0}
                aria-label={label}
                aria-pressed={isSelected}
                className="cursor-pointer focus:outline-none"
                onClick={() => onSelectState(s.ibgeCode)}
                onFocus={() => onSelectState(s.ibgeCode)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectState(s.ibgeCode);
                  }
                }}
              >
                <title>{label}</title>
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
                    fontSize={13}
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

      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-cabgen-200 inline-block" />
          {legendLow}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-full bg-cabgen-200 inline-block" />
          {legendHigh}
        </span>
      </div>
    </div>
  );
};

export default BrazilMapSvg;
