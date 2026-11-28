export const formatDate = (
  value: Date | string | number | null | undefined,
  lang: string,
): string => {
  if (value === undefined || value === null || value === "") return "-";
  const d = value instanceof Date ? value : new Date(value);
  return isNaN(d.getTime())
    ? "-"
    : d.toLocaleDateString(lang, { timeZone: "UTC" });
};

export const formatDateInput = (
  d: Date | string | null | undefined,
): string => {
  if (!d) return "";
  const date = d instanceof Date ? d : new Date(d);
  if (isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
};

export const formatDuration = (
  startedAt: Date | string | null | undefined,
  finishedAt: Date | string | null | undefined,
): string => {
  if (!startedAt) return "-";
  const start = new Date(startedAt);
  const end = finishedAt ? new Date(finishedAt) : new Date();
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return "-";
  const mins = Math.max(
    0,
    Math.round((end.getTime() - start.getTime()) / 60000),
  );
  if (mins === 0) return "< 1 min";
  return `${mins} min`;
};

export const formatMinutes = (v: number): string =>
  v < 1 ? "<1" : String(Math.round(v));

export const formatMinutesLabel = (
  v: number,
  singular: string,
  plural: string,
): string =>
  v < 1 || Math.round(v) === 1
    ? `${v < 1 ? "<1" : "1"} ${singular}`
    : `${Math.round(v)} ${plural}`;

export const matchOptionValue = (
  opts: { value: string; label: string }[],
  searchVal: string | null | undefined,
): string => {
  if (!searchVal) return "";
  const matchByValue = opts.find((o) => o.value === searchVal);
  if (matchByValue) return matchByValue.value;
  const matchByLabel = opts.find((o) => o.label === searchVal);
  if (matchByLabel) return matchByLabel.value;
  return searchVal;
};

export const sortOptionsByLabel = <T extends { label: string }>(
  options: T[],
): T[] =>
  [...options].sort((a, b) =>
    a.label.localeCompare(b.label, undefined, { sensitivity: "base" }),
  );
