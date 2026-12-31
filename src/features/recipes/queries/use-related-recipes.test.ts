import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Recipe } from "../types/recipe.types";
import { recipeKeys } from "./recipe-keys";
import { useRelatedRecipes } from "./use-related-recipes";

const mocks = vi.hoisted(() => ({
  useQueries: vi.fn(),
}));

vi.mock("@tanstack/react-query", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@tanstack/react-query")>();

  return {
    ...actual,
    useQueries: mocks.useQueries,
  };
});

function makeRecipe(id: number, name: string, tags: string[] = []): Recipe {
  return {
    id,
    name,
    ingredients: ["Tomato"],
    instructions: ["Cook."],
    prepTimeMinutes: 10,
    cookTimeMinutes: 20,
    servings: 2,
    difficulty: "Easy",
    cuisine: "Italian",
    caloriesPerServing: 300,
    tags,
    userId: 12,
    image: `https://example.com/${id}.webp`,
    rating: 4.8,
    reviewCount: 83,
    mealType: ["Dinner"],
  };
}

const currentRecipe = makeRecipe(11, "Current Pasta Recipe", [
  "Italian",
  "Dinner",
  "Italian",
  "Quick",
  "Vegetarian",
]);

describe("useRelatedRecipes", () => {
  beforeEach(() => {
    mocks.useQueries.mockReset();
    mocks.useQueries.mockReturnValue([]);
  });

  it("queries a capped set of unique tags and returns deduplicated recipes excluding the current one", () => {
    const firstRelated = makeRecipe(12, "Tomato Gnocchi");
    const secondRelated = makeRecipe(13, "Vegetarian Lasagna");
    mocks.useQueries.mockReturnValue([
      {
        data: { recipes: [currentRecipe, firstRelated] },
        isPending: false,
        isError: false,
        refetch: vi.fn(),
      },
      {
        data: { recipes: [firstRelated, secondRelated] },
        isPending: false,
        isError: false,
        refetch: vi.fn(),
      },
      {
        data: { recipes: [] },
        isPending: false,
        isError: false,
        refetch: vi.fn(),
      },
    ]);

    const { result } = renderHook(() => useRelatedRecipes(currentRecipe));

    expect(result.current.recipes.map(({ id }) => id)).toEqual([12, 13]);
    expect(result.current.hasTags).toBe(true);
    const queryOptions: Array<{ queryKey: readonly unknown[] }> =
      mocks.useQueries.mock.calls[0][0].queries;
    expect(queryOptions.map((query) => query.queryKey)).toEqual([
      recipeKeys.list({ page: 1, pageSize: 5, tag: "Italian" }),
      recipeKeys.list({ page: 1, pageSize: 5, tag: "Dinner" }),
      recipeKeys.list({ page: 1, pageSize: 5, tag: "Quick" }),
    ]);
  });

  it("aggregates pending and error states and retries every tag query", () => {
    const firstRetry = vi.fn();
    const secondRetry = vi.fn();
    mocks.useQueries.mockReturnValue([
      {
        data: undefined,
        isPending: true,
        isError: false,
        refetch: firstRetry,
      },
      {
        data: undefined,
        isPending: false,
        isError: true,
        refetch: secondRetry,
      },
    ]);

    const { result } = renderHook(() => useRelatedRecipes(currentRecipe));

    expect(result.current.isPending).toBe(true);
    expect(result.current.hasError).toBe(true);
    act(() => result.current.retry());
    expect(firstRetry).toHaveBeenCalledOnce();
    expect(secondRetry).toHaveBeenCalledOnce();
  });

  it("reports when a recipe has no tags to search", () => {
    const { result } = renderHook(() =>
      useRelatedRecipes(makeRecipe(21, "Recipe Without Tags")),
    );

    expect(result.current.hasTags).toBe(false);
    expect(result.current.recipes).toEqual([]);
    expect(mocks.useQueries).toHaveBeenCalledWith({ queries: [] });
  });
});
