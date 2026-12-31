import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Recipe } from "../types/recipe.types";
import RecipeDetailsCard from "./recipe-detail-card";

const mocks = vi.hoisted(() => ({
  useRecipeAuthor: vi.fn(),
}));

vi.mock("../queries/use-recipe-author", () => ({
  useRecipeAuthor: mocks.useRecipeAuthor,
}));

const recipe: Recipe = {
  id: 21,
  name: "Golden Vegetable Jollof Rice",
  ingredients: ["2 cups rice", "1 red pepper", "2 cups stock"],
  instructions: ["Blend the peppers.", "Cook the rice until tender."],
  prepTimeMinutes: 20,
  cookTimeMinutes: 45,
  servings: 4,
  difficulty: "Medium",
  cuisine: "West African",
  caloriesPerServing: 420,
  tags: ["Rice", "Dinner"],
  userId: 7,
  image: "https://example.com/jollof-rice.webp",
  rating: 4.7,
  reviewCount: 36,
  mealType: ["Lunch", "Dinner"],
};

function renderDetailsCard() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <RecipeDetailsCard recipe={recipe} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("RecipeDetailsCard", () => {
  beforeEach(() => {
    mocks.useRecipeAuthor.mockReset();
    mocks.useRecipeAuthor.mockReturnValue({
      data: { firstName: "Amina", lastName: "Bello" },
      isError: false,
    });
  });

  it("shows recipe identity, author, rating, and grouped time and serving details", () => {
    renderDetailsCard();

    expect(
      screen.getByRole("heading", { name: "Golden Vegetable Jollof Rice" }),
    ).toBeInTheDocument();
    expect(screen.getByText("West African")).toBeInTheDocument();
    expect(screen.getByText("By Amina Bello")).toBeInTheDocument();
    expect(screen.getByText("Medium")).toHaveClass(
      "rounded-full",
      "bg-amber-500",
      "text-amber-950",
      "ring-1",
    );
    expect(
      screen.getByRole("img", {
        name: "Rated 4.7 out of 5 stars from 36 reviews",
      }),
    ).toBeInTheDocument();
    const totalTimeLabel = screen.getByText("Total time");
    expect(totalTimeLabel.parentElement?.parentElement).toHaveClass(
      "bg-[#fcfaf8]",
      "shadow-sm",
    );
    expect(screen.getByText("65 min")).toBeInTheDocument();
    expect(screen.getByText("420 kcal")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  it("keeps ingredients checkable and presents instructions as ordered steps", () => {
    renderDetailsCard();

    const instructions = screen.getByRole("list", { name: "Instructions" });
    expect(within(instructions).getAllByRole("listitem")).toHaveLength(2);

    const riceCheckbox = screen.getByRole("checkbox", {
      name: "2 cups rice",
    });
    expect(screen.getByText("0 of 3 checked")).toBeInTheDocument();

    fireEvent.click(riceCheckbox);

    expect(riceCheckbox).toBeChecked();
    expect(screen.getByText("1 of 3 checked")).toBeInTheDocument();
  });

  it("explains when author details cannot be loaded", () => {
    mocks.useRecipeAuthor.mockReturnValue({
      data: undefined,
      isError: true,
    });

    renderDetailsCard();

    expect(screen.getByText("Author details unavailable")).toBeInTheDocument();
  });
});
