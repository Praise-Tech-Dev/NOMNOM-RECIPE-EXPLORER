import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Recipe } from "../types/recipe.types";
import { RecipeEditorialCard } from "./recipe-editorial-card";

const mocks = vi.hoisted(() => ({
  useRecipeAuthor: vi.fn(),
}));

vi.mock("../queries/use-recipe-author", () => ({
  useRecipeAuthor: mocks.useRecipeAuthor,
}));

const recipe: Recipe = {
  id: 11,
  name: "Slow-Roasted Tomato and Herb Pasta",
  ingredients: ["Tomato", "Pasta"],
  instructions: ["Cook."],
  prepTimeMinutes: 10,
  cookTimeMinutes: 25,
  servings: 2,
  difficulty: "Easy",
  cuisine: "Italian",
  caloriesPerServing: 300,
  tags: ["Pasta"],
  userId: 12,
  image: "https://example.com/recipe.webp",
  rating: 4.8,
  reviewCount: 83,
  mealType: ["Dinner"],
};

function renderCompactCard() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <RecipeEditorialCard recipe={recipe} variant="compact" />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("RecipeEditorialCard compact variant", () => {
  beforeEach(() => {
    mocks.useRecipeAuthor.mockReset();
    mocks.useRecipeAuthor.mockReturnValue({
      data: { firstName: "Jamie", lastName: "Lee" },
      isError: false,
    });
  });

  it("shows cuisine and existing recipe metadata in compact mode", () => {
    renderCompactCard();

    expect(
      screen.getByRole("heading", {
        name: "Slow-Roasted Tomato and Herb Pasta",
      }),
    ).toBeInTheDocument();
    const cuisinePill = screen.getByText("Italian");
    expect(cuisinePill).toBeInTheDocument();
    expect(cuisinePill).toHaveClass("shadow-sm");
    expect(cuisinePill).not.toHaveClass("border");
    expect(screen.getByText("10 min prep")).toBeInTheDocument();
    expect(screen.getByText("By Jamie Lee")).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "Rated 4.8 out of 5 stars from 83 reviews",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Save recipe" }),
    ).toBeInTheDocument();
  });
});
