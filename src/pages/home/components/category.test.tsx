import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RecipeListResponse } from "../../../features/recipes/types/recipe-list.types";
import Category from "./category";

const { mockUseRecipes } = vi.hoisted(() => ({
  mockUseRecipes: vi.fn(),
}));

vi.mock("../../../features/recipes/queries/use-recipes", () => ({
  useRecipes: mockUseRecipes,
}));

const recipesByMealType: Record<string, RecipeListResponse> = {
  Breakfast: {
    recipes: [
      {
        id: 1,
        name: "Breakfast recipe",
        ingredients: [],
        instructions: [],
        prepTimeMinutes: 10,
        cookTimeMinutes: 10,
        servings: 2,
        difficulty: "Easy",
        cuisine: "American",
        caloriesPerServing: 200,
        tags: [],
        userId: 1,
        image: "https://example.com/breakfast.webp",
        rating: 4.5,
        reviewCount: 10,
        mealType: ["Breakfast"],
      },
    ],
    total: 1,
    skip: 0,
    limit: 1,
  },
  Lunch: {
    recipes: [],
    total: 0,
    skip: 0,
    limit: 1,
  },
  Dinner: {
    recipes: [],
    total: 0,
    skip: 0,
    limit: 1,
  },
};

function renderCategory() {
  return render(
    <MemoryRouter>
      <Category />
    </MemoryRouter>,
  );
}

describe("Category", () => {
  beforeEach(() => {
    mockUseRecipes.mockReset();
    mockUseRecipes.mockImplementation(
      ({ mealType }: { mealType: string }) => ({
        data: recipesByMealType[mealType],
        isPending: false,
        isError: false,
        isFetching: false,
        refetch: vi.fn(),
      }),
    );
  });

  it("shows three meal-type links backed by one-recipe filtered queries", () => {
    renderCategory();

    expect(
      screen.getByRole("link", { name: "Browse Breakfast recipes" }),
    ).toHaveAttribute("href", "/recipes?mealType=Breakfast");
    expect(
      screen.getByRole("link", { name: "Browse Lunch recipes" }),
    ).toHaveAttribute("href", "/recipes?mealType=Lunch");
    expect(
      screen.getByRole("link", { name: "Browse Dinner recipes" }),
    ).toHaveAttribute("href", "/recipes?mealType=Dinner");
    expect(mockUseRecipes).toHaveBeenNthCalledWith(1, {
      page: 1,
      pageSize: 1,
      mealType: "Breakfast",
    });
    expect(mockUseRecipes).toHaveBeenNthCalledWith(2, {
      page: 1,
      pageSize: 1,
      mealType: "Lunch",
    });
    expect(mockUseRecipes).toHaveBeenNthCalledWith(3, {
      page: 1,
      pageSize: 1,
      mealType: "Dinner",
    });
  });

  it("shows an accessible loading state for a pending category", () => {
    mockUseRecipes.mockImplementation(({ mealType }: { mealType: string }) => ({
      data: undefined,
      isPending: mealType === "Lunch",
      isError: false,
      isFetching: mealType === "Lunch",
      refetch: vi.fn(),
    }));

    renderCategory();

    expect(
      screen.getByRole("status", { name: "Loading Lunch recipes" }),
    ).toBeInTheDocument();
  });

  it("lets visitors retry a failed category image request", () => {
    const refetch = vi.fn();
    mockUseRecipes.mockImplementation(({ mealType }: { mealType: string }) => ({
      data: mealType === "Lunch" ? undefined : recipesByMealType[mealType],
      isPending: false,
      isError: mealType === "Lunch",
      isFetching: false,
      refetch: mealType === "Lunch" ? refetch : vi.fn(),
    }));

    renderCategory();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(refetch).toHaveBeenCalledOnce();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Couldn’t load a matching recipe.",
    );
  });
});
