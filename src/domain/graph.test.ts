import { describe, expect, it } from "vitest";
import { buildGraph, isIsolated, neighborsOf } from "./graph";
import { decisions, requirements, risks } from "../testUtils/fixtureCatalog";

describe("buildGraph", () => {
  const graph = buildGraph(decisions, requirements, risks);

  it("indexes every decision by id", () => {
    expect(graph.byId.size).toBe(decisions.length);
  });

  it("creates one edge per declared relation", () => {
    // adr-a-relatesTo->adr-b, adr-b-relatesTo->adr-a, adr-b-dependsOn->adr-a,
    // adr-d-dependsOn->adr-b, adr-broken-dependsOn->missing
    expect(graph.edges).toHaveLength(5);
  });

  it("keeps edges even when the target id does not resolve (broken link)", () => {
    const broken = graph.edges.find((e) => e.to === "adr-does-not-exist");
    expect(broken).toBeDefined();
    expect(graph.byId.has("adr-does-not-exist")).toBe(false);
  });
});

describe("neighborsOf / isIsolated", () => {
  const graph = buildGraph(decisions, requirements, risks);

  it("finds outgoing and incoming edges for a connected node", () => {
    const { outgoing, incoming } = neighborsOf(graph, "adr-a");
    expect(outgoing).toHaveLength(1); // adr-a relatesTo adr-b
    expect(incoming).toHaveLength(2); // adr-b relatesTo adr-a, adr-b dependsOn adr-a
  });

  it("flags a decision with no edges as isolated", () => {
    expect(isIsolated(graph, "adr-c")).toBe(true);
  });

  it("does not flag a connected decision as isolated", () => {
    expect(isIsolated(graph, "adr-a")).toBe(false);
  });
});
