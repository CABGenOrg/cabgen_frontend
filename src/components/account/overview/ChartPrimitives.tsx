"use client";

import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

export type ChartDatum = { name: string; value: number; fill: string };
export type DurationDatum = { name: string; avg: number; p95: number };
export type MonthDatum = { name: string; value: number };
export type GroupedBarSeries = { key: string; label: string; color: string };
export type StepSummaryDatum = {
  name: string;
  min: number;
  avg: number;
  max: number;
};
export type StepPercentileDatum = {
  name: string;
  p50: number;
  p95: number;
  p99: number;
};

export const STATUS_COLORS: Record<string, string> = {
  pending: "#FCD34D",
  running: "#60A5FA",
  done: "#34D399",
  failed: "#F87171",
};

export const TYPE_COLORS = ["#0A6354", "#59A5D8", "#34B290"];

export const BAR_COLORS = [
  "#0A6354",
  "#59A5D8",
  "#34B290",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#14B8A6",
  "#F97316",
  "#6366F1",
  "#84CC16",
  "#A855F7",
];

export type ChartLegendItem = { label: string; color: string; italic?: boolean };

export const ChartCard: React.FC<{
  title: string;
  description?: string;
  legendItems?: ChartLegendItem[];
  height?: number;
  children: React.ReactNode;
}> = ({ title, description, legendItems, height, children }) => (
  <div className="bg-card rounded-lg shadow-md border border-border p-5 animate-fade-in-up">
    <div className="mb-4">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {description && (
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      )}
      {legendItems && legendItems.length > 0 && (
        <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-2.5">
          {legendItems.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className={item.italic ? "italic" : undefined}>
                {item.label}
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
    <div
      className={height ? undefined : "h-[300px] md:h-[350px]"}
      style={height ? { height } : undefined}
    >
      {children}
    </div>
  </div>
);

export const DonutChartCard: React.FC<{
  title: string;
  data: ChartDatum[];
  innerRadius?: string | number;
}> = ({ title, data, innerRadius = "50%" }) => (
  <ChartCard title={title}>
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={innerRadius}
          outerRadius="80%"
          paddingAngle={2}
          label={({ name, percent }) =>
            `${name} ${(percent * 100).toFixed(0)}%`
          }
        >
          {data.map((entry, i) => (
            <Cell key={`cell-${i}`} fill={entry.fill} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number, name: string) => [value, name]} />
        <Legend iconType="circle" />
      </PieChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const HorizontalBarChartCard: React.FC<{
  title: string;
  description?: string;
  legendItems?: ChartLegendItem[];
  data: ChartDatum[];
  yAxisWidth?: number;
  countLabel?: string;
  tickFormatter?: (v: number) => string;
  tooltipFormatter?: (
    val: number,
    itemName?: string,
  ) => [string | number] | [string | number, string];
  allowDecimals?: boolean;
  variant?: "default" | "ranked";
  italicLabels?: boolean;
}> = ({
  title,
  description,
  legendItems,
  data,
  yAxisWidth = 110,
  countLabel,
  tickFormatter,
  tooltipFormatter,
  allowDecimals = false,
  variant = "default",
  italicLabels = false,
}) => {
  if (variant === "ranked") {
    const maxVal = Math.max(...data.map((d) => d.value), 0);
    const totalVal = data.reduce((sum, d) => sum + d.value, 0);

    return (
      <ChartCard title={title} description={description} legendItems={legendItems}>
        <div
          role="list"
          className="h-full overflow-y-auto pr-1 space-y-3"
        >
          {data.map((item) => {
            const widthPct =
              maxVal > 0 && item.value > 0
                ? Math.max((item.value / maxVal) * 100, 2)
                : 0;
            const pct =
              totalVal > 0 ? Math.round((item.value / totalVal) * 100) : 0;
            const isItalic = italicLabels && item.name.includes(" ");

            return (
              <div
                key={item.name}
                role="listitem"
                title={`${item.name}: ${item.value}`}
              >
                <div className="flex items-baseline justify-between gap-3 mb-1">
                  <span
                    className={`text-sm font-medium text-foreground break-words leading-snug ${
                      isItalic ? "italic" : ""
                    }`}
                  >
                    {item.name}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold tabular-nums text-muted-foreground shrink-0">
                    {totalVal > 0 ? `${item.value} (${pct}%)` : item.value}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: item.fill,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </ChartCard>
    );
  }

  const chartHeight = data.length > 8 ? data.length * 34 + 40 : undefined;

  return (
    <ChartCard
      title={title}
      description={description}
      legendItems={legendItems}
      height={chartHeight}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ left: 10, right: 20, top: 5, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="hsl(var(--border))"
            horizontal={false}
          />
          <XAxis
            type="number"
            allowDecimals={allowDecimals}
            tickFormatter={tickFormatter}
          />
          <YAxis
            dataKey="name"
            type="category"
            width={yAxisWidth}
            interval={0}
            tick={{ fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: "hsl(var(--muted) / 0.5)" }}
            formatter={(
              val: number,
              _name: string,
              item: { payload?: { name?: string } },
            ) =>
              tooltipFormatter
                ? tooltipFormatter(val, item?.payload?.name)
                : [val, countLabel ?? ""]
            }
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={`cell-${i}`} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export const DurationBarChartCard: React.FC<{
  title: string;
  data: DurationDatum[];
  avgLabel: string;
  p95Label: string;
  fmtMin: (v: number) => string;
  fmtDur: (v: number) => string;
}> = ({ title, data, avgLabel, p95Label, fmtMin, fmtDur }) => (
  <ChartCard title={title}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout="vertical"
        margin={{ left: 10, right: 20, top: 5, bottom: 5 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="hsl(var(--border))"
          horizontal={false}
        />
        <XAxis type="number" tickFormatter={(v: number) => fmtMin(v)} />
        <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 12 }} />
        <Tooltip
          cursor={{ fill: "hsl(var(--muted) / 0.5)" }}
          formatter={(val: number, name: string) => [
            fmtDur(Number(val)),
            name === "avg" ? avgLabel : p95Label,
          ]}
        />
        <Legend
          formatter={(value: string) =>
            value === "avg" ? avgLabel : p95Label
          }
          iconType="circle"
        />
        <Bar dataKey="avg" name="avg" fill="#0A6354" radius={[4, 4, 0, 0]} />
        <Bar dataKey="p95" name="p95" fill="#F59E0B" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const GroupedBarChartCard: React.FC<{
  title: string;
  data: Record<string, string | number>[];
  series: GroupedBarSeries[];
  yAxisWidth?: number;
  valueFormatter: (v: number) => string;
}> = ({ title, data, series, yAxisWidth = 155, valueFormatter }) => {
  const height = Math.max(360, data.length * 56);
  const labelMap = Object.fromEntries(series.map((s) => [s.key, s.label]));
  return (
    <ChartCard title={title} height={height}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ left: 10, right: 20, top: 5, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="hsl(var(--border))"
            horizontal={false}
          />
          <XAxis type="number" tickFormatter={(v: number) => valueFormatter(v)} />
          <YAxis
            dataKey="name"
            type="category"
            width={yAxisWidth}
            interval={0}
            tick={{ fontSize: 14 }}
          />
          <Tooltip
            cursor={{ fill: "hsl(var(--muted) / 0.5)" }}
            formatter={(val: number, name: string) => [
              valueFormatter(Number(val)),
              labelMap[name] ?? name,
            ]}
          />
          <Legend
            formatter={(value: string) => labelMap[value] ?? value}
            iconType="circle"
          />
          {series.map((s) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.key}
              fill={s.color}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export const MonthlyLineChartCard: React.FC<{
  title: string;
  data: MonthDatum[];
  countLabel: string;
}> = ({ title, data, countLabel }) => (
  <ChartCard title={title}>
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{ left: 10, right: 20, top: 5, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis allowDecimals={false} width={40} tick={{ fontSize: 12 }} />
        <Tooltip formatter={(val: number) => [val, countLabel]} />
        <Line
          type="monotone"
          dataKey="value"
          stroke="#0A6354"
          strokeWidth={2}
          dot={{ r: 3 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const StackedAreaChartCard: React.FC<{
  title: string;
  description?: string;
  data: Record<string, number | string>[];
  series: string[];
  xKey?: string;
  colors?: string[];
  countLabel?: string;
}> = ({
  title,
  description,
  data,
  series,
  xKey = "year",
  colors = BAR_COLORS,
  countLabel,
}) => (
  <ChartCard title={title} description={description}>
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{ left: 0, right: 20, top: 5, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey={xKey} tick={{ fontSize: 12 }} />
        <YAxis allowDecimals={false} width={40} tick={{ fontSize: 12 }} />
        <Tooltip
          formatter={(val: number, name: string) => [
            val,
            countLabel ? `${name} (${countLabel})` : name,
          ]}
        />
        <Legend iconType="circle" />
        {series.map((key, idx) => {
          const color = colors[idx % colors.length];
          return (
            <Area
              key={key}
              type="monotone"
              dataKey={key}
              stackId="1"
              stroke={color}
              fill={color}
              fillOpacity={0.55}
            />
          );
        })}
      </AreaChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const MultiLineChartCard: React.FC<{
  title: string;
  description?: string;
  data: Record<string, number | string>[];
  series: string[];
  xKey?: string;
  colors?: string[];
  countLabel?: string;
}> = ({
  title,
  description,
  data,
  series,
  xKey = "year",
  colors = BAR_COLORS,
  countLabel,
}) => (
  <ChartCard title={title} description={description}>
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{ left: 0, right: 20, top: 5, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey={xKey} tick={{ fontSize: 12 }} />
        <YAxis allowDecimals={false} width={40} tick={{ fontSize: 12 }} />
        <Tooltip
          formatter={(val: number, name: string) => [
            val,
            countLabel ? `${name} (${countLabel})` : name,
          ]}
        />
        <Legend iconType="circle" />
        {series.map((key, idx) => (
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            stroke={colors[idx % colors.length]}
            strokeWidth={2.5}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  </ChartCard>
);
