import { describe, expect, it } from "vitest";
import { searchDecisions } from "./search";
import { decisions } from "../testUtils/fixtureCatalog";

describe("searchDecisions", () => {
  it("returns everything for an empty query", () => {
    expect(searchDecisions(decisions, "")).toHaveLength(decisions.length);
  });

  it("matches by id, case-insensitively", () => {
    const result = searchDecisions(decisions, "ADR-A");
    expect(result.map((d) => d.id)).toEqual(["adr-a"]);
  });

  it("matches by title substring", () => {
    const result = searchDecisions(decisions, "ajv en runtime");
    expect(result.map((d) => d.id)).toEqual(["adr-b"]);
  });

  it("returns an empty array when nothing matches", () => {
    expect(searchDecisions(decisions, "no-existe-esto")).toEqual([]);
  });
});
