import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import MainLayout from "./main-layout";

vi.mock("../shared/components/header", () => ({
  default: () => null,
}));

vi.mock("../shared/components/footer", () => ({
  default: () => null,
}));

vi.mock("../features/recipes/components/saved-recipe-drawer", () => ({
  default: () => null,
}));

function NavigationButton() {
  const navigate = useNavigate();

  return (
    <button type="button" onClick={() => navigate("/recipes")}>
      Browse recipes
    </button>
  );
}

describe("MainLayout navigation scroll", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("scrolls to the top when the route changes", () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<NavigationButton />} />
            <Route path="/recipes" element={<p>Recipe results</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    scrollTo.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Browse recipes" }));

    expect(screen.getByText("Recipe results")).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  });
});
