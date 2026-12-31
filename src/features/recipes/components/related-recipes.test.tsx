import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Recipe } from "../types/recipe.types";
import RelatedRecipes from "./related-recipes";

const mocks = vi.hoisted(() => ({
  useRelatedRecipes: vi.fn(),
  useRecipeAuthor: vi.fn(),
}));

vi.mock("../queries/use-related-recipes", () => ({
  useRelatedRecipes: mocks.useRelatedRecipes,
}));

vi.mock("../queries/use-recipe-author", () => ({
  useRecipeAuthor: mocks.useRecipeAuthor,
}));

const relatedRecipe: Recipe = {
  id: 12,
  name: "Tomato Gnocchi",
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
  image: "https://example.com/gnocchi.webp",
  rating: 4.8,
  reviewCount: 83,
  mealType: ["Dinner"],
};

function renderRelatedRecipes() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <RelatedRecipes recipe={relatedRecipe} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("RelatedRecipes", () => {
  beforeEach(() => {
    mocks.useRelatedRecipes.mockReset();
    mocks.useRelatedRecipes.mockReturnValue({
      recipes: [relatedRecipe],
      hasError: false,
      hasTags: true,
      isPending: false,
      retry: vi.fn(),
    });
    mocks.useRecipeAuthor.mockReset();
    mocks.useRecipeAuthor.mockReturnValue({
      data: { firstName: "Jamie", lastName: "Lee" },
      isError: false,
    });
  });

  it("renders related recipes using the editorial card", () => {
    renderRelatedRecipes();

    expect(
      screen.getByRole("heading", { name: "Related Recipes" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Tomato Gnocchi" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "Rated 4.8 out of 5 stars from 83 reviews",
      }),
    ).toBeInTheDocument();
  });

  it("shows a loading skeleton while recommendations are pending", () => {
    mocks.useRelatedRecipes.mockReturnValue({
      recipes: [],
      hasError: false,
      hasTags: true,
      isPending: true,
      retry: vi.fn(),
    });

    renderRelatedRecipes();

    expect(
      screen.getByRole("status", { name: "Loading related recipes" }),
    ).toBeInTheDocument();
  });

  it("shows a browse prompt when there are no related recipes", () => {
    mocks.useRelatedRecipes.mockReturnValue({
      recipes: [],
      hasError: false,
      hasTags: false,
      isPending: false,
      retry: vi.fn(),
    });

    renderRelatedRecipes();

    expect(
      screen.getByText(
        "This recipe has no tags for finding similar recipes.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Browse recipes" }),
    ).toHaveAttribute("href", "/recipes");
  });

  it("retries failed recommendations without showing an empty-result message", () => {
    const retry = vi.fn();
    mocks.useRelatedRecipes.mockReturnValue({
      recipes: [],
      hasError: true,
      hasTags: true,
      isPending: false,
      retry,
    });

    renderRelatedRecipes();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.queryByText("No similar recipes found yet."),
    ).not.toBeInTheDocument();
  });
});
