import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Recipe } from "../types/recipe.types";
import { recipeStore } from "../store/recipe-ui-store";
import SavedRecipeItem from "./saved-recipe-item";

const mocks = vi.hoisted(() => ({
  useRecipe: vi.fn(),
  useRecipeAuthor: vi.fn(),
}));

vi.mock("../queries/use-recipe", () => ({
  useRecipe: mocks.useRecipe,
}));

vi.mock("../queries/use-recipe-author", () => ({
  useRecipeAuthor: mocks.useRecipeAuthor,
}));

const recipe: Recipe = {
  id: 98765,
  name: "Herbed Tomato Pasta",
  ingredients: ["Tomato"],
  instructions: ["Cook."],
  prepTimeMinutes: 10,
  cookTimeMinutes: 20,
  servings: 2,
  difficulty: "Easy",
  cuisine: "Italian",
  caloriesPerServing: 300,
  tags: ["Pasta"],
  userId: 12,
  image: "https://example.com/pasta.webp",
  rating: 4.8,
  reviewCount: 83,
  mealType: ["Dinner"],
};

function renderSavedItem() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <SavedRecipeItem recipeId={recipe.id} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("SavedRecipeItem", () => {
  beforeEach(() => {
    mocks.useRecipe.mockReset();
    mocks.useRecipe.mockReturnValue({
      data: recipe,
      isPending: false,
      isError: false,
    });
    mocks.useRecipeAuthor.mockReset();
    mocks.useRecipeAuthor.mockReturnValue({
      data: { firstName: "Jamie", lastName: "Lee" },
      isError: false,
    });
    recipeStore.setState((state) => ({
      ...state,
      isSavedRecipesDrawerOpen: true,
      savedRecipeIds: state.savedRecipeIds.filter((id) => id !== recipe.id),
    }));
  });

  afterEach(() => {
    recipeStore.setState((state) => ({
      ...state,
      isSavedRecipesDrawerOpen: false,
      savedRecipeIds: state.savedRecipeIds.filter((id) => id !== recipe.id),
    }));
  });

  it("uses the editorial card and preserves saved-recipe removal", () => {
    recipeStore.setState((state) => ({
      ...state,
      savedRecipeIds: [...state.savedRecipeIds, recipe.id],
    }));

    renderSavedItem();

    expect(
      screen.getByRole("heading", { name: "Herbed Tomato Pasta" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Italian")).toBeInTheDocument();
    expect(screen.getByText("By Jamie Lee")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Remove from saved recipes",
      }),
    );

    expect(recipeStore.state.savedRecipeIds).not.toContain(recipe.id);
  });

  it("closes the saved drawer when opening the recipe", () => {
    renderSavedItem();

    fireEvent.click(
      screen.getByRole("link", { name: "View Herbed Tomato Pasta recipe" }),
    );

    expect(recipeStore.state.isSavedRecipesDrawerOpen).toBe(false);
  });
});
