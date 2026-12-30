import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Recipe } from "../../../features/recipes/types/recipe.types";
import TopRatedRecipes from "./top-rated-recipes";

const { mockUseRecipeAuthor, mockUseRecipes } = vi.hoisted(() => ({
  mockUseRecipeAuthor: vi.fn(),
  mockUseRecipes: vi.fn(),
}));

vi.mock("../../../features/recipes/queries/use-recipe-author", () => ({
  useRecipeAuthor: mockUseRecipeAuthor,
}));

vi.mock("../../../features/recipes/queries/use-recipes", () => ({
  useRecipes: mockUseRecipes,
}));

const recipe: Recipe = {
  id: 11,
  name: "Rated recipe",
  ingredients: ["Tomato"],
  instructions: ["Cook."],
  prepTimeMinutes: 10,
  cookTimeMinutes: 20,
  servings: 2,
  difficulty: "Easy",
  cuisine: "Italian",
  caloriesPerServing: 300,
  tags: ["Italian"],
  userId: 12,
  image: "https://example.com/recipe.webp",
  rating: 4.8,
  reviewCount: 83,
  mealType: ["Dinner"],
};

function renderTopRated() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <TopRatedRecipes />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("TopRatedRecipes", () => {
  beforeEach(() => {
    mockUseRecipeAuthor.mockReset();
    mockUseRecipeAuthor.mockReturnValue({
      data: { firstName: "Jamie", lastName: "Lee" },
      isError: false,
    });
    mockUseRecipes.mockReset();
    mockUseRecipes.mockReturnValue({
      data: {
        recipes: Array.from({ length: 8 }, (_, index) => ({
          ...recipe,
          id: recipe.id + index,
        })),
        total: 50,
        skip: 0,
        limit: 8,
      },
      isPending: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    });
  });

  it("loads a small rating-descending preview and links to the full sorted list", () => {
    renderTopRated();

    expect(screen.getByText("Get our top picks")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Top Rated Recipes" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View All Top Rated" }),
    ).toHaveAttribute("href", "/recipes?sortBy=rating&order=desc");
    expect(
      screen.getByRole("region", {
        name: "Top Rated recipes",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Swipe to explore")).toBeInTheDocument();
    expect(screen.getAllByText("4.8")).toHaveLength(8);
    expect(mockUseRecipes).toHaveBeenCalledWith(
      {
        page: 1,
        pageSize: 8,
        sortBy: "rating",
        order: "desc",
      },
      true,
      { staleTime: 60_000 },
    );
  });

  it("moves through the cards with accessible previous and next controls", () => {
    renderTopRated();

    const track = screen
      .getByRole("region", { name: "Top Rated recipes" })
      .querySelector("ul");
    expect(track).not.toBeNull();
    if (!track) return;

    const firstCard = track.querySelector("li");
    expect(firstCard).not.toBeNull();
    if (!firstCard) return;

    Object.defineProperty(track, "scrollWidth", {
      configurable: true,
      value: 1000,
    });
    Object.defineProperty(track, "clientWidth", {
      configurable: true,
      value: 400,
    });
    Object.defineProperty(track, "scrollLeft", {
      configurable: true,
      value: 0,
      writable: true,
    });
    Object.defineProperty(firstCard, "getBoundingClientRect", {
      configurable: true,
      value: () => ({ width: 200 }),
    });
    const scrollBy = vi.fn();
    Object.defineProperty(track, "scrollBy", {
      configurable: true,
      value: scrollBy,
    });

    fireEvent.scroll(track);
    fireEvent.click(screen.getByRole("button", { name: "Next Top Rated recipes" }));

    expect(scrollBy).toHaveBeenCalledWith({ left: 200 });
    Object.defineProperty(track, "scrollLeft", {
      configurable: true,
      value: 200,
      writable: true,
    });
    fireEvent.scroll(track);
    expect(
      screen.getByRole("button", { name: "Previous Top Rated recipes" }),
    ).toBeEnabled();
  });
});
