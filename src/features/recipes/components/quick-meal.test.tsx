import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { recipeStore } from "../store/recipe-ui-store";
import type { RecipeListResponse } from "../types/recipe-list.types";
import { QuickMeal } from "./quick-meal";

const { mockGetRecipes, mockUseRecipeAuthor, mockUseRecipes } = vi.hoisted(
  () => ({
    mockGetRecipes: vi.fn(),
    mockUseRecipeAuthor: vi.fn(),
    mockUseRecipes: vi.fn(),
  }),
);

vi.mock("../api/recipes-api", () => ({
  getRecipe: vi.fn(),
  getRecipeAuthor: vi.fn(),
  getRecipes: mockGetRecipes,
  getRecipeTags: vi.fn(),
}));

vi.mock("../queries/use-recipe-author", () => ({
  useRecipeAuthor: mockUseRecipeAuthor,
}));

vi.mock("../queries/use-recipes", () => ({
  useRecipes: mockUseRecipes,
}));

const quickRecipe = {
  id: 21,
  name: "Quick pasta",
  ingredients: ["Pasta"],
  instructions: ["Cook the pasta."],
  prepTimeMinutes: 5,
  cookTimeMinutes: 10,
  servings: 2,
  difficulty: "Easy",
  cuisine: "Italian",
  caloriesPerServing: 300,
  tags: ["Quick", "Pasta"],
  userId: 7,
  image: "https://example.com/quick-pasta.webp",
  rating: 4.5,
  reviewCount: 12,
  mealType: ["Dinner"],
};

const pastaRecipe = {
  ...quickRecipe,
  id: 22,
  name: "Pasta recipe",
  difficulty: "Medium",
  rating: 4.2,
  reviewCount: 8,
  tags: ["Pasta"],
};

const recipesByTag: Record<string, RecipeListResponse> = {
  Quick: {
    recipes: [quickRecipe],
    total: 1,
    skip: 0,
    limit: 6,
  },
  Vegetarian: {
    recipes: [],
    total: 0,
    skip: 0,
    limit: 6,
  },
  Chicken: {
    recipes: [],
    total: 0,
    skip: 0,
    limit: 6,
  },
  Pasta: {
    recipes: [pastaRecipe],
    total: 1,
    skip: 0,
    limit: 6,
  },
  Salad: {
    recipes: [],
    total: 0,
    skip: 0,
    limit: 6,
  },
  Dessert: {
    recipes: [],
    total: 0,
    skip: 0,
    limit: 6,
  },
};

function renderQuickMeal() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <QuickMeal />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("QuickMeal", () => {
  beforeEach(() => {
    mockGetRecipes.mockReset();
    mockGetRecipes.mockImplementation(
      async ({ tag }: { tag: string }) => recipesByTag[tag],
    );
    mockUseRecipeAuthor.mockReset();
    mockUseRecipeAuthor.mockReturnValue({
      data: { firstName: "Jamie", lastName: "Lee" },
      isError: false,
    });
    mockUseRecipes.mockReset();
    recipeStore.setState((state) => ({ ...state, recipeView: "grid" }));
    mockUseRecipes.mockImplementation(({ tag }: { tag: string }) => ({
      data: recipesByTag[tag],
      isPending: false,
      isError: false,
      isFetching: false,
      isPlaceholderData: false,
      refetch: vi.fn(),
    }));
  });

  it("starts with Quick Meals and shows the editorial recipe details", () => {
    renderQuickMeal();

    expect(
      screen.getByRole("heading", { name: "Quick Meals" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Quick Meals" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Quick pasta")).toBeInTheDocument();
    expect(screen.getByText("5 min prep")).toBeInTheDocument();
    expect(screen.getByText("By Jamie Lee")).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "Rated 4.5 out of 5 stars from 12 reviews",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save recipe" })).toBeVisible();
    expect(mockUseRecipes).toHaveBeenCalledWith(
      {
        page: 1,
        pageSize: 6,
        tag: "Quick",
      },
      true,
      { staleTime: 30_000 },
    );
  });

  it("updates the selected filter and recipe collection", () => {
    renderQuickMeal();

    fireEvent.click(screen.getByRole("button", { name: "Pasta" }));

    expect(
      screen.getByRole("heading", { name: "Pasta Recipes" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pasta" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("Pasta recipe")).toBeInTheDocument();
    expect(screen.queryByText("Quick pasta")).not.toBeInTheDocument();
    expect(mockUseRecipes).toHaveBeenLastCalledWith(
      {
        page: 1,
        pageSize: 6,
        tag: "Pasta",
      },
      true,
      { staleTime: 30_000 },
    );
  });

  it("uses a wider two-column layout when compact view is selected", () => {
    recipeStore.setState((state) => ({ ...state, recipeView: "compact" }));

    renderQuickMeal();

    const section = screen.getByRole("region", { name: "Quick Meals" });
    expect(section.querySelector('[class~="md:grid-cols-2"]')).toBeInTheDocument();
    expect(section.querySelector('[class~="lg:grid-cols-4"]')).not.toBeInTheDocument();
  });

  it("prefetches filter results when a button receives keyboard focus", async () => {
    renderQuickMeal();

    fireEvent.focus(screen.getByRole("button", { name: "Pasta" }));

    await waitFor(() => {
      expect(mockGetRecipes).toHaveBeenCalledWith(
        {
          page: 1,
          pageSize: 6,
          tag: "Pasta",
        },
        expect.anything(),
      );
    });
  });

  it("shows a clear empty state when a filter has no matches", () => {
    renderQuickMeal();

    fireEvent.click(screen.getByRole("button", { name: "Vegetarian" }));

    expect(
      screen.getByText(
        "No vegetarian recipes are available yet. Try another filter.",
      ),
    ).toBeInTheDocument();
  });

  it("shows a retry action when recipes fail to load", () => {
    const refetch = vi.fn();
    mockUseRecipes.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      isFetching: false,
      isPlaceholderData: false,
      refetch,
    });

    renderQuickMeal();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(refetch).toHaveBeenCalledOnce();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "We couldn’t load recipes for the quick meals filter.",
    );
  });
});
