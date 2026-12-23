import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatLocalDate,
  formatDateTime,
  formatDateInput,
  formatDuration,
  formatMinutes,
  formatMinutesShort,
  formatMinutesLabel,
  matchOptionValue,
  sortOptionsByLabel,
} from "../formatters";

describe("formatDate", () => {
  it("returns dash for empty or invalid values", () => {
    expect(formatDate(null, "en-US")).toBe("-");
    expect(formatDate(undefined, "en-US")).toBe("-");
    expect(formatDate("", "en-US")).toBe("-");
    expect(formatDate("not-a-date", "en-US")).toBe("-");
  });

  it("formats date string in given locale with UTC timezone", () => {
    expect(formatDate("2024-01-15", "en-US")).toBe("1/15/2024");
    expect(formatDate("2024-01-15", "pt-BR")).toBe("15/01/2024");
  });

  it("accepts Date instances", () => {
    expect(formatDate(new Date("2024-06-01"), "en-US")).toBe("6/1/2024");
  });
});

describe("formatLocalDate", () => {
  it("returns dash for empty or invalid values", () => {
    expect(formatLocalDate(null, "en-US")).toBe("-");
    expect(formatLocalDate(undefined, "en-US")).toBe("-");
    expect(formatLocalDate("", "en-US")).toBe("-");
    expect(formatLocalDate("not-a-date", "en-US")).toBe("-");
  });

  it("formats timestamps in local timezone without forcing UTC", () => {
    const iso = "2026-12-11T02:00:23Z";
    expect(formatLocalDate(iso, "pt-BR")).toBe(
      new Date(iso).toLocaleDateString("pt-BR"),
    );
    expect(formatLocalDate(iso, "en-US")).toBe(
      new Date(iso).toLocaleDateString("en-US"),
    );
  });
});

describe("formatDateTime", () => {
  it("returns dash for empty or invalid values", () => {
    expect(formatDateTime(null, "pt-BR")).toBe("-");
    expect(formatDateTime("", "pt-BR")).toBe("-");
    expect(formatDateTime("bad", "pt-BR")).toBe("-");
  });

  it("formats timestamps with local date and time without comma", () => {
    const iso = "2026-12-11T02:00:23Z";
    const d = new Date(iso);
    const expected = `${d.toLocaleDateString("pt-BR")} ${d.toLocaleTimeString(
      "pt-BR",
      {
        hour: "2-digit",
        minute: "2-digit",
      },
    )}`;
    expect(formatDateTime(iso, "pt-BR")).toBe(expected);
    expect(formatDateTime(iso, "pt-BR")).not.toContain(",");
  });
});

describe("formatDateInput", () => {
  it("returns empty string for null or invalid dates", () => {
    expect(formatDateInput(null)).toBe("");
    expect(formatDateInput("nope")).toBe("");
  });

  it("returns ISO yyyy-mm-dd", () => {
    expect(formatDateInput("2024-03-05T10:00:00Z")).toBe("2024-03-05");
    expect(formatDateInput(new Date("2024-03-05T10:00:00Z"))).toBe(
      "2024-03-05",
    );
  });
});

describe("formatDuration", () => {
  it("returns dash without start date or with invalid dates", () => {
    expect(formatDuration(null, "2024-01-01")).toBe("-");
    expect(formatDuration("nope", "2024-01-01")).toBe("-");
    expect(formatDuration("2024-01-01T10:00:00Z", "nope")).toBe("-");
  });

  it("formats elapsed minutes", () => {
    expect(
      formatDuration("2024-01-01T10:00:00Z", "2024-01-01T10:31:00Z"),
    ).toBe("31 min");
  });

  it("shows sub-minute durations as '< 1 min'", () => {
    expect(
      formatDuration("2024-01-01T10:00:00Z", "2024-01-01T10:00:20Z"),
    ).toBe("< 1 min");
  });

  it("clamps negative durations", () => {
    expect(
      formatDuration("2024-01-01T10:30:00Z", "2024-01-01T10:00:00Z"),
    ).toBe("< 1 min");
  });
});

describe("formatMinutes", () => {
  it("shows '<1' below one minute", () => {
    expect(formatMinutes(0.4)).toBe("<1");
  });

  it("rounds to nearest minute", () => {
    expect(formatMinutes(5.4)).toBe("5");
    expect(formatMinutes(5.6)).toBe("6");
  });
});

describe("formatMinutesShort", () => {
  it("formats zero and tiny positive durations cleanly", () => {
    expect(formatMinutesShort(0)).toBe("0 min");
    expect(formatMinutesShort(0.005)).toBe("< 0.01 min");
  });

  it("formats fractional minutes below one minute", () => {
    expect(formatMinutesShort(0.05)).toBe("0.05 min");
    expect(formatMinutesShort(0.5)).toBe("0.5 min");
  });

  it("formats exact integers without trailing decimals", () => {
    expect(formatMinutesShort(1)).toBe("1 min");
    expect(formatMinutesShort(2)).toBe("2 min");
  });

  it("formats decimals rounded to two places and strips trailing zeros", () => {
    expect(formatMinutesShort(1.5)).toBe("1.5 min");
    expect(formatMinutesShort(2.004)).toBe("2 min");
    expect(formatMinutesShort(3.256)).toBe("3.26 min");
  });
});

describe("formatMinutesLabel", () => {
  it("uses singular with '<1' below one minute", () => {
    expect(formatMinutesLabel(0.4, "min", "mins")).toBe("<1 min");
  });

  it("uses singular for exactly one minute", () => {
    expect(formatMinutesLabel(1, "min", "mins")).toBe("1 min");
  });

  it("uses rounded plural otherwise", () => {
    expect(formatMinutesLabel(2.4, "min", "mins")).toBe("2 mins");
    expect(formatMinutesLabel(5.6, "min", "mins")).toBe("6 mins");
  });
});

describe("matchOptionValue", () => {
  const opts = [
    { value: "staph-aureus", label: "Staphylococcus aureus" },
    { value: "e-coli", label: "Escherichia coli" },
  ];

  it("returns empty string without search value", () => {
    expect(matchOptionValue(opts, null)).toBe("");
    expect(matchOptionValue(opts, undefined)).toBe("");
    expect(matchOptionValue(opts, "")).toBe("");
  });

  it("matches by value", () => {
    expect(matchOptionValue(opts, "e-coli")).toBe("e-coli");
  });

  it("matches by label and returns its value", () => {
    expect(matchOptionValue(opts, "Escherichia coli")).toBe("e-coli");
  });

  it("returns search value when nothing matches", () => {
    expect(matchOptionValue(opts, "unknown")).toBe("unknown");
  });
});

describe("sortOptionsByLabel", () => {
  it("sorts case-insensitively without mutating input", () => {
    const input = [
      { value: "b", label: "banana" },
      { value: "a", label: "Apple" },
    ];

    const sorted = sortOptionsByLabel(input);

    expect(sorted.map((o) => o.value)).toEqual(["a", "b"]);
    expect(input[0].value).toBe("b");
  });
});
