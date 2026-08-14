import { describe, expect, it } from "vitest";
import { buildGraph } from "./graph";
import { traceImpact } from "./traceImpact";
import { decisions, requirements, risks } from "../testUtils/fixtureCatalog";

describe("traceImpact", () => {
  const graph = buildGraph(decisions, requirements, risks);

  it("returns empty traces for an unknown id", () => {
    const trace = traceImpact(graph, "does-not-exist");
    expect(trace).toEqual({
      decisionId: "does-not-exist",
      upstream: [],
      downstream: [],
      related: [],
    });
  });

  it("computes the transitive upstream foundation (dependsOn/supersedes)", () => {
    // adr-d dependsOn adr-b dependsOn adr-a
    const trace = traceImpact(graph, "adr-d");
    expect(trace.upstream.sort()).toEqual(["adr-a", "adr-b"]);
  });

  it("computes the transitive downstream impact", () => {
    // adr-a is depended on by adr-b, which is depended on by adr-d
    const trace = traceImpact(graph, "adr-a");
    expect(trace.downstream.sort()).toEqual(["adr-b", "adr-d"]);
  });

  it("lists direct relatesTo peers without expanding them transitively", () => {
    const trace = traceImpact(graph, "adr-a");
    expect(trace.related).toEqual(["adr-b"]);
  });

  it("leaves an isolated decision with empty traces", () => {
    const trace = traceImpact(graph, "adr-c");
    expect(trace).toEqual({
      decisionId: "adr-c",
      upstream: [],
      downstream: [],
      related: [],
    });
  });
});
