import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSelector } from "@tanstack/react-store";
import { recipesOptions } from "../queries/recipe-options";
import { recipeStore } from "../store/recipe-ui-store";
import { useRecipes } from "../queries/use-recipes";
import { RecipeEditorialCard } from "./recipe-editorial-card";

const quickMealFilters = [
  { label: "Quick Meals", tag: "Quick", heading: "Quick Meals" },
  { label: "Vegetarian", tag: "Vegetarian", heading: "Vegetarian Recipes" },
  { label: "Chicken", tag: "Chicken", heading: "Chicken Recipes" },
  { label: "Pasta", tag: "Pasta", heading: "Pasta Recipes" },
  { label: "Salad", tag: "Salad", heading: "Salad Recipes" },
  { label: "Dessert", tag: "Dessert", heading: "Dessert Recipes" },
] as const;

const recipesPerFilter = 6;
const quickMealStaleTime = 30_000;

export function QuickMeal() {
  const [selectedTag, setSelectedTag] = useState<string>(
    quickMealFilters[0].tag,
  );
  const queryClient = useQueryClient();
  const selectedFilter =
    quickMealFilters.find((filter) => filter.tag === selectedTag) ??
    quickMealFilters[0];
  const {
    data,
    isPending,
    isError,
    isFetching,
    isPlaceholderData,
    refetch,
  } = useRecipes({
    page: 1,
    pageSize: recipesPerFilter,
    tag: selectedTag,
  }, true, { staleTime: quickMealStaleTime });
  const recipeView = useSelector(recipeStore, (state) => state.recipeView);
  const isLoadingResults = (isPending && !data) || isPlaceholderData;
  const showError = isError && (!data || isPlaceholderData);
  const recipeGridClassName =
    recipeView === "grid"
      ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      : "grid grid-cols-1 gap-3 md:grid-cols-2";

  const prefetchFilter = (tag: string) => {
    void queryClient.prefetchQuery({
      ...recipesOptions({
        page: 1,
        pageSize: recipesPerFilter,
        tag,
      }),
      staleTime: quickMealStaleTime,
    });
  };

  return (
    <section
      aria-labelledby="quick-meal-heading"
      aria-busy={isLoadingResults}
      className="w-full py-home-section"
    >
      <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e4381b]">
        Explore recipes
      </p>
      <h2
        id="quick-meal-heading"
        className="mt-1 font-serif text-2xl tracking-tight text-[#292521] sm:text-3xl"
      >
        {selectedFilter.heading}
      </h2>

      <div className="mt-4">
        <div
          role="group"
          aria-label="Filter recipes by category"
          className="flex flex-wrap gap-2"
        >
          {quickMealFilters.map((filter) => {
            const isSelected = filter.tag === selectedTag;

            return (
              <button
                key={filter.tag}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedTag(filter.tag)}
                onPointerEnter={() => prefetchFilter(filter.tag)}
                onFocus={() => prefetchFilter(filter.tag)}
                className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16] ${
                  isSelected
                    ? "border-[#e4381b] bg-[#e4381b] text-white"
                    : "border-stone-300 bg-white text-[#292521] hover:border-[#e4381b] hover:text-[#c92e16]"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {isError && data && !isPlaceholderData && (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-3 border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <p>Couldn’t refresh these recipes. Showing the last loaded results.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="min-h-9 rounded-full border border-amber-700 px-4 font-semibold transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 disabled:cursor-wait disabled:opacity-60"
          >
            {isFetching ? "Trying again…" : "Try again"}
          </button>
        </div>
      )}

      {showError ? (
        <div
          role="alert"
          className="mt-4 border border-red-200 bg-red-50 px-4 py-5 text-sm text-red-900"
        >
          <p>
            We couldn’t load recipes for the{" "}
            {selectedFilter.label.toLowerCase()} filter.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="mt-3 min-h-10 rounded-full bg-[#e4381b] px-4 font-semibold text-white transition-colors hover:bg-[#c92e16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16] disabled:cursor-wait disabled:opacity-60"
          >
            {isFetching ? "Trying again…" : "Try again"}
          </button>
        </div>
      ) : isLoadingResults ? (
        <div
          role="status"
          aria-label={`Loading ${selectedFilter.label.toLowerCase()} recipes`}
          className={`mt-4 ${recipeGridClassName}`}
        >
          <span className="sr-only">
            Loading {selectedFilter.label.toLowerCase()} recipes
          </span>
          {Array.from({ length: recipesPerFilter }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className={`animate-pulse bg-slate-200 ${
                recipeView === "grid" ? "aspect-square" : "h-36"
              }`}
            />
          ))}
        </div>
      ) : data?.recipes.length ? (
        <div className={`mt-4 ${recipeGridClassName}`}>
          {data.recipes.map((recipe) => (
            <RecipeEditorialCard
              key={recipe.id}
              recipe={recipe}
              variant={recipeView}
            />
          ))}
        </div>
      ) : (
        <p className="mt-4 border border-stone-200 bg-stone-50 px-4 py-6 text-sm text-slate-600">
          No {selectedFilter.label.toLowerCase()} recipes are available yet. Try
          another filter.
        </p>
      )}
    </section>
  );
}
