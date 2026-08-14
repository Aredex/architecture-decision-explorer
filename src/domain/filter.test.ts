import { describe, expect, it } from "vitest";
import { filterByDateRange, filterByStatus } from "./filter";
import { decisions } from "../testUtils/fixtureCatalog";

describe("filterByStatus", () => {
  it("returns everything when no status is selected", () => {
    expect(filterByStatus(decisions, [])).toHaveLength(decisions.length);
  });

  it("filters to a single status", () => {
    const result = filterByStatus(decisions, ["proposed"]);
    expect(result.map((d) => d.id)).toEqual(["adr-c"]);
  });

  it("filters to a union of statuses", () => {
    const result = filterByStatus(decisions, ["proposed", "superseded"]);
    expect(result.map((d) => d.id).sort()).toEqual(["adr-broken", "adr-c"]);
  });
});

describe("filterByDateRange", () => {
  it("returns everything when no range is given", () => {
    expect(filterByDateRange(decisions, {})).toHaveLength(decisions.length);
  });

  it("filters by from/to boundaries inclusively", () => {
    const result = filterByDateRange(decisions, {
      from: "2026-08-01",
      to: "2026-08-02",
    });
    expect(result.map((d) => d.id).sort()).toEqual(["adr-a", "adr-b"]);
  });

  it("excludes decisions outside the range", () => {
    const result = filterByDateRange(decisions, { from: "2026-08-03" });
    expect(result.map((d) => d.id).sort()).toEqual(["adr-c", "adr-d"]);
  });
});
