import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Recipe } from "../../../features/recipes/types/recipe.types";
import PopularRecipes from "./popular-recipes";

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
  name: "Reader favorite",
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

function renderMostReviewed() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <PopularRecipes />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("PopularRecipes", () => {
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

  it("shows a review-count-sorted carousel with an accessible way to explore it", () => {
    renderMostReviewed();

    expect(
      screen.getByRole("heading", { name: "Most Reviewed Recipes" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View All Most Reviewed" }),
    ).toHaveAttribute("href", "/recipes?sortBy=reviewCount&order=desc");
    expect(
      screen.getByRole("region", { name: "Most Reviewed recipes" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Swipe to explore")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Next Most Reviewed recipes" }),
    ).toBeInTheDocument();
    expect(mockUseRecipes).toHaveBeenCalledWith(
      {
        page: 1,
        pageSize: 8,
        sortBy: "reviewCount",
        order: "desc",
      },
      true,
      { staleTime: 60_000 },
    );
  });

  it("shows an empty state when the API has no reviewed recipes", () => {
    mockUseRecipes.mockReturnValue({
      data: { recipes: [], total: 0, skip: 0, limit: 8 },
      isPending: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    });

    renderMostReviewed();

    expect(
      screen.getByText("No reviewed recipes are available yet."),
    ).toBeInTheDocument();
  });
});
