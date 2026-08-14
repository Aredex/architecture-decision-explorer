import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Workbench } from "./Workbench";
import { decisions, requirements, risks } from "../testUtils/fixtureCatalog";

// jsdom has no real Web Worker implementation. Mounting Workbench always
// constructs one (useAnalysisRun's effect), so we stub a no-op Worker here
// just to let the component mount; the worker's real behavior (including
// cancellation) is covered by the Playwright E2E suite in a real browser,
// see e2e/happy-path.spec.ts and ADR-008.
class FakeWorker {
  addEventListener() {}
  removeEventListener() {}
  postMessage() {}
  terminate() {}
}

beforeEach(() => {
  vi.stubGlobal("Worker", FakeWorker);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Workbench — browsing (search, filter, trace impact)", () => {
  it("lists every decision by default", () => {
    render(
      <Workbench
        decisions={decisions}
        requirements={requirements}
        risks={risks}
      />,
    );
    const list = screen.getByRole("list", {
      name: /decisiones de arquitectura/i,
    });
    expect(within(list).getAllByRole("listitem")).toHaveLength(
      decisions.length,
    );
  });

  it("filters the list as the visitor types a search query", async () => {
    const user = userEvent.setup();
    render(
      <Workbench
        decisions={decisions}
        requirements={requirements}
        risks={risks}
      />,
    );
    await user.type(
      screen.getByLabelText(/buscar decisión/i),
      "ajv en runtime",
    );
    const list = screen.getByRole("list", {
      name: /decisiones de arquitectura/i,
    });
    expect(within(list).getAllByRole("listitem")).toHaveLength(1);
    expect(
      screen.getByText(/validador manual en vez de ajv en runtime/i),
    ).toBeInTheDocument();
  });

  it("filters by status", async () => {
    const user = userEvent.setup();
    render(
      <Workbench
        decisions={decisions}
        requirements={requirements}
        risks={risks}
      />,
    );
    await user.click(screen.getByLabelText(/^propuesta$/i));
    const list = screen.getByRole("list", {
      name: /decisiones de arquitectura/i,
    });
    expect(within(list).getAllByRole("listitem")).toHaveLength(1); // only adr-c
  });

  it("opens a decision's detail, including its trace-impact chips, on selection", async () => {
    const user = userEvent.setup();
    render(
      <Workbench
        decisions={decisions}
        requirements={requirements}
        risks={risks}
      />,
    );
    await user.click(
      screen.getByRole("button", { name: /usar ssh para git/i }),
    );
    expect(
      screen.getByRole("heading", { name: /usar ssh para git/i }),
    ).toBeInTheDocument();
    // adr-a relatesTo adr-b (and adr-b depends on adr-a): the impact panel
    // should render at least one clickable "adr-b" chip.
    expect(
      screen.getAllByRole("button", { name: "adr-b" }).length,
    ).toBeGreaterThan(0);
  });

  it("shows the empty state when no decision matches the filters", async () => {
    const user = userEvent.setup();
    render(
      <Workbench
        decisions={decisions}
        requirements={requirements}
        risks={risks}
      />,
    );
    await user.type(
      screen.getByLabelText(/buscar decisión/i),
      "no-existe-esto-en-ningun-lado",
    );
    expect(screen.getByText(/ningún adr coincide/i)).toBeInTheDocument();
  });
});
