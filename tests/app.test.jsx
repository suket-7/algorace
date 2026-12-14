// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import App from "../src/App";
import { makeMaze } from "../src/algorithms/mazes";
import { encodeGrid } from "../src/core/grid";
import { rankTraces } from "../src/core/race";

beforeAll(() => { // things a real browser has and the test browser doesn't
  window.ResizeObserver = class { observe() {} disconnect() {} };
  window.matchMedia = () => ({ matches: true });
  window.scrollTo = () => {};
  HTMLCanvasElement.prototype.getContext = () => null;
});
afterEach(cleanup);

const open = (url) => render(<MemoryRouter initialEntries={[url]}><App /></MemoryRouter>);
const press = (name) => fireEvent.click(screen.getByRole("button", { name }));
const step = () => Number(screen.getByLabelText(/^Step/).value);

describe("sorting page", () => {
  it("steps forwards and backwards with buttons and keys", () => {
    open("/sorting?sort=bubble&n=5&input=reversed");
    press("One step forward");
    expect(screen.getByText("Compare 5 and 4.")).toBeTruthy();
    act(() => { for (let i = 0; i < 3; i++) document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })); });
    expect(step()).toBe(4);
    fireEvent.keyDown(document.body, { key: "ArrowLeft" });
    expect(step()).toBe(3);
  });
  it("reports the result at the end", () => {
    open("/sorting?sort=bubble&n=5&input=reversed");
    press("Skip to the end");
    expect(screen.getByText("Sorted after 20 steps.")).toBeTruthy(); // 10 comparisons and 10 swaps
  });
  it("survives a nonsense link", () => {
    open("/sorting?sort=bogo&n=banana&input=%00&seed=-5");
    expect(screen.getByRole("radio", { name: "Quick sort" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByLabelText(/^Values/).value).toBe("24");
  });
});

describe("race page", () => {
  it("opens the lanes from a link and shows the results when everyone has finished", () => {
    open("/race?lanes=merge,bubble&n=40");
    expect(screen.queryByRole("table")).toBeNull();
    press("Skip to the end");
    const rows = screen.getAllByRole("row").slice(1).map((r) => r.textContent);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain("1stMerge sort");
  });
  it("keeps between two and four lanes", () => {
    open("/race");
    expect(screen.getByRole("checkbox", { name: "Bubble sort" }).disabled).toBe(true); // four already picked
    fireEvent.click(screen.getByRole("checkbox", { name: "Heap sort" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Merge sort" }));
    expect(screen.getByRole("checkbox", { name: "Quick sort" }).disabled).toBe(true); // can't go below two
    expect(screen.getByRole("checkbox", { name: "Bubble sort" }).disabled).toBe(false);
  });
  it("races searches on a shared grid", () => {
    open(`/race?kind=path&grid=${encodeGrid(makeMaze("rooms", 15, 15, 3))}`);
    press("Skip to the end");
    expect(screen.getAllByRole("row")).toHaveLength(5);
  });
});

describe("rankTraces", () => {
  const lane = (id, finishAt, extra) => ({ algorithm: { id }, trace: { finishAt, ...extra } });
  it("shares places on a tie", () => {
    const { places } = rankTraces([lane("a", 9), lane("b", 5), lane("c", 9), lane("d", 12)]);
    expect([...places]).toEqual([["b", 1], ["a", 2], ["c", 2], ["d", 4]]);
  });
  it("puts searches without a route last", () => {
    const { places } = rankTraces([lane("lost", 3, { route: null }), lane("found", 50, { route: [1] })]);
    expect(places.get("found")).toBe(1);
  });
});

it("shows a friendly page for unknown addresses", () => {
  open("/nope");
  expect(screen.getByText("This page doesn't exist")).toBeTruthy();
});
