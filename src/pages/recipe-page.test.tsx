import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import RecipePage from "./receipe-page";

const mocks = vi.hoisted(() => ({
  useRecipes: vi.fn(),
  refetch: vi.fn(),
  useRecipeAuthor: vi.fn(),
}));

// Helper component to track current URL query parameters in tests
function LocationDisplay() {
  const location = useLocation();
  return <div data-testid="url-location">{location.search}</div>;
}

// Mock hooks to isolate UI & debounce testing
vi.mock("../features/recipes/queries/use-recipes", () => ({
  useRecipes: mocks.useRecipes,
}));

vi.mock("../features/recipes/queries/use-recipe-tags", () => ({
  useRecipeTags: () => ({ data: [] }),
}));

vi.mock("../features/recipes/queries/use-recipe-author", () => ({
  useRecipeAuthor: mocks.useRecipeAuthor,
}));

vi.mock("../features/add-recipe/mutations/use-add-recipe", () => ({
  useAddRecipe: () => ({ mutate: vi.fn() }),
}));

describe("RecipePage Debounced Search", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.useFakeTimers();
    queryClient = new QueryClient();
    mocks.refetch.mockReset();
    mocks.useRecipeAuthor.mockReset();
    mocks.useRecipeAuthor.mockReturnValue({
      data: { firstName: "Jamie", lastName: "Lee" },
      isError: false,
    });
    mocks.useRecipes.mockReturnValue({
      data: { recipes: [], total: 0 },
      isPending: false,
      isError: false,
      isPlaceholderData: false,
      isFetching: false,
      refetch: mocks.refetch,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const renderWithProviders = (initialUrl = "/recipes") => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[initialUrl]}>
          <LocationDisplay />
          <Routes>
            <Route path="/recipes" element={<RecipePage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
  };

  it("updates input immediately but does not update URL before 400ms", () => {
    renderWithProviders();

    const input = screen.getByPlaceholderText(
      /search recipes/i,
    ) as HTMLInputElement;

    // Type query
    fireEvent.change(input, { target: { value: "burger" } });
    expect(input.value).toBe("burger");

    // Advance 200ms (timer not elapsed yet)
    act(() => {
      vi.advanceTimersByTime(200);
    });

    const locationText = screen.getByTestId("url-location").textContent;
    expect(locationText).not.toContain("q=burger");
  });

  it("updates the URL searchParams after 400ms of inactivity", () => {
    renderWithProviders();

    const input = screen.getByPlaceholderText(
      /search recipes/i,
    ) as HTMLInputElement;

    fireEvent.change(input, { target: { value: "pasta" } });

    // Advance full debounce delay
    act(() => {
      vi.advanceTimersByTime(400);
    });

    const locationText = screen.getByTestId("url-location").textContent;
    expect(locationText).toContain("q=pasta");
    expect(locationText).toContain("page=1");
  });

  it("labels the rating-descending collection as Top Rated Recipes", () => {
    renderWithProviders("/recipes?sortBy=rating&order=desc");

    expect(
      screen.getByRole("heading", { name: "Top Rated Recipes" }),
    ).toBeInTheDocument();
  });

  it("labels the review-count-descending collection as Most Popular Recipes", () => {
    renderWithProviders("/recipes?sortBy=reviewCount&order=desc");

    expect(
      screen.getByRole("heading", { name: "Most Popular Recipes" }),
    ).toBeInTheDocument();
  });

  it("labels meal-type-filtered results with the selected meal type", () => {
    renderWithProviders("/recipes?mealType=Breakfast");

    expect(
      screen.getByRole("heading", { name: "Breakfast Recipes" }),
    ).toBeInTheDocument();
  });

  it("labels tag-filtered results with the selected tag", () => {
    renderWithProviders("/recipes?tag=Italian");

    expect(
      screen.getByRole("heading", { name: "Italian Recipes" }),
    ).toBeInTheDocument();
  });

  it("shows a recipe-list skeleton while the first page is loading", () => {
    mocks.useRecipes.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      isPlaceholderData: false,
      isFetching: true,
      refetch: mocks.refetch,
    });

    renderWithProviders();

    expect(
      screen.getByRole("status", { name: "Loading recipes" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
  });

  it("shows an empty state when the current query has no recipes", () => {
    renderWithProviders();

    expect(
      screen.getByRole("heading", { name: "No recipes found" }),
    ).toBeInTheDocument();
  });

  it("uses the editorial recipe card with cuisine and ratings in the results", () => {
    mocks.useRecipes.mockReturnValue({
      data: {
        recipes: [
          {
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
          },
        ],
        total: 1,
      },
      isPending: false,
      isError: false,
      isPlaceholderData: false,
      isFetching: false,
      refetch: mocks.refetch,
    });

    renderWithProviders();

    expect(
      screen.getByRole("heading", {
        name: "Slow-Roasted Tomato and Herb Pasta",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Italian")).toBeInTheDocument();
    expect(screen.getByText("By Jamie Lee")).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "Rated 4.8 out of 5 stars from 83 reviews",
      }),
    ).toBeInTheDocument();
  });

  it("offers a retry action when recipes fail to load", async () => {
    mocks.useRecipes.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      isPlaceholderData: false,
      isFetching: false,
      refetch: mocks.refetch,
    });

    renderWithProviders();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(mocks.refetch).toHaveBeenCalledOnce();
  });
});
