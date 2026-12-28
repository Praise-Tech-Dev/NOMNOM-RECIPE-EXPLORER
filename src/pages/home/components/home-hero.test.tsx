import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import fallbackRecipeImage from "../../../assets/fallback-recipe-image.webp";
import type { RecipeListResponse } from "../../../features/recipes/types/recipe-list.types";
import HomeHero from "./home-hero";

const { mockUseRecipes, mockUseRecipeAuthor } = vi.hoisted(() => ({
  mockUseRecipes: vi.fn(),
  mockUseRecipeAuthor: vi.fn(),
}));

vi.mock("../../../features/recipes/queries/use-recipes", () => ({
  useRecipes: mockUseRecipes,
}));

vi.mock("../../../features/recipes/queries/use-recipe-author", () => ({
  useRecipeAuthor: mockUseRecipeAuthor,
}));

const recipe = {
  id: 1,
  name: "Classic Margherita Pizza",
  ingredients: ["Pizza dough", "Tomato sauce", "Fresh mozzarella cheese"],
  instructions: ["Bake until the crust is golden."],
  prepTimeMinutes: 20,
  cookTimeMinutes: 15,
  servings: 4,
  difficulty: "Easy",
  cuisine: "Italian",
  caloriesPerServing: 300,
  tags: ["Pizza", "Italian"],
  userId: 45,
  image: "https://cdn.dummyjson.com/recipe-images/1.webp",
  rating: 4.6,
  reviewCount: 98,
  mealType: ["Dinner"],
};

function renderHomeHero() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <HomeHero />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("HomeHero", () => {
  beforeEach(() => {
    mockUseRecipes.mockReset();
    mockUseRecipeAuthor.mockReset();
    mockUseRecipeAuthor.mockReturnValue({
      data: { firstName: "Carter", lastName: "Rivera" },
    });
  });

  it("shows a top-rated recipe with API-provided details and a recipe link", () => {
    const data: RecipeListResponse = {
      recipes: [recipe],
      total: 1,
      skip: 0,
      limit: 1,
    };
    mockUseRecipes.mockReturnValue({
      data,
      isPending: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    });

    renderHomeHero();

    expect(
      screen.getByRole("heading", { name: "Classic Margherita Pizza" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/35\s+min/)).toBeInTheDocument();
    expect(screen.getByText("By Carter Rivera")).toHaveClass("font-semibold");
    expect(
      screen.getByText(
        /Tired of bland meals\? Discover how to make Classic Margherita Pizza at home/,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("By Carter Rivera")).toBeInTheDocument();
    expect(screen.getByText("Italian")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Recipe details" }))
      .toContainElement(screen.getByText(/35\s+min/));
    const rating = screen.getByRole("img", {
      name: "Rated 4.6 out of 5 stars from 98 reviews",
    });
    expect(rating).toBeInTheDocument();
    expect(rating.querySelectorAll("svg")).toHaveLength(5);
    expect(
      screen.getByRole("link", { name: "View Recipe" }),
    ).toHaveAttribute("href", "/recipes/1");
    expect(mockUseRecipeAuthor).toHaveBeenCalledWith(recipe.userId);
    expect(mockUseRecipes).toHaveBeenCalledWith({
      page: 1,
      pageSize: 1,
      sortBy: "rating",
      order: "desc",
    });
  });

  it("explains when the linked author profile cannot be loaded", () => {
    mockUseRecipes.mockReturnValue({
      data: {
        recipes: [recipe],
        total: 1,
        skip: 0,
        limit: 1,
      },
      isPending: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    });
    mockUseRecipeAuthor.mockReturnValue({
      data: undefined,
      isError: true,
    });

    renderHomeHero();

    expect(screen.getByText("Author details unavailable")).toBeInTheDocument();
  });

  it("shows an accessible loading state while the recipe request is pending", () => {
    mockUseRecipes.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      isFetching: true,
      refetch: vi.fn(),
    });

    renderHomeHero();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading featured recipe",
    );
  });

  it("lets the visitor retry when the recipe request fails", () => {
    const refetch = vi.fn();
    mockUseRecipes.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      isFetching: false,
      refetch,
    });

    renderHomeHero();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(refetch).toHaveBeenCalledOnce();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("uses the existing fallback image if the recipe photo fails", () => {
    mockUseRecipes.mockReturnValue({
      data: {
        recipes: [recipe],
        total: 1,
        skip: 0,
        limit: 1,
      },
      isPending: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    });

    renderHomeHero();
    fireEvent.error(screen.getByRole("img", { name: recipe.name }));

    expect(screen.getByRole("img", { name: recipe.name })).toHaveAttribute(
      "src",
      fallbackRecipeImage,
    );
  });
});
