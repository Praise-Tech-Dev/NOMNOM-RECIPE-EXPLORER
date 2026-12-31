import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Footer from "./footer";

const { mockOpenSavedRecipeDrawer } = vi.hoisted(() => ({
  mockOpenSavedRecipeDrawer: vi.fn(),
}));

vi.mock("../../features/recipes/store/recipe-ui-store", () => ({
  openSavedRecipeDrawer: mockOpenSavedRecipeDrawer,
}));

describe("Footer", () => {
  beforeEach(() => {
    mockOpenSavedRecipeDrawer.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("only links to available pages and recipe collections", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(
      screen.getByRole("link", { name: "Browse Recipes" }),
    ).toHaveAttribute("href", "/recipes");
    expect(
      screen.getByRole("link", { name: "Top Rated Recipes" }),
    ).toHaveAttribute("href", "/recipes?sortBy=rating&order=desc");
    expect(
      screen.getByRole("link", { name: "Most Popular Recipes" }),
    ).toHaveAttribute("href", "/recipes?sortBy=reviewCount&order=desc");
    expect(
      screen.queryByRole("link", { name: /about|privacy|articles|contact/i }),
    ).not.toBeInTheDocument();
  });

  it("opens the existing saved-recipes drawer action", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Saved Recipes" }));

    expect(mockOpenSavedRecipeDrawer).toHaveBeenCalledOnce();
  });

  it("scrolls to the top when a footer route link is clicked", () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Browse Recipes" }));

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });
});
