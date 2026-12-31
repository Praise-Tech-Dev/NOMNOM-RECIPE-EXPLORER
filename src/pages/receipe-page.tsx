// import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { RecipeEditorialCard } from "../features/recipes/components/recipe-editorial-card";
import { useRecipes } from "../features/recipes/queries/use-recipes";
import { useEffect, useState } from "react";
import type {
  SortField,
  SortOrder,
} from "../features/recipes/types/recipe-list-params";
import { useRecipeTags } from "../features/recipes/queries/use-recipe-tags";
import RecentlyViewedRecipes from "../features/recipes/components/recently-viewed-recipes";
import { useSelector } from "@tanstack/react-store";
import { recipeStore, toggleRecipeView } from "../features/recipes/store/recipe-ui-store";
import { ChevronDown, Grid2X2, List, Search } from "lucide-react";
import AddRecipeModal from "../features/add-recipe/components/add-recipe-modal";
import { RecipeListSkeleton } from "../features/recipes/components/recipe-list-skeleton";

export default function RecipePage() {
  // const [page, setPage] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  // const [searchInput, setSearchInput] = useState(searchParams.get("q") || "");
  const page = parseInt(searchParams.get("page") || "1");
  const q = searchParams.get("q") || "";
  const sortBy = (searchParams.get("sortBy") as SortField) || undefined;
  const order = (searchParams.get("order") as SortOrder) || undefined;
  const tag = searchParams.get("tag") || "";
  const mealType = searchParams.get("mealType") || "";
  const isTopRatedView =
    sortBy === "rating" && order === "desc" && !q && !tag && !mealType;
  const isMostPopularView =
    sortBy === "reviewCount" && order === "desc" && !q && !tag && !mealType;
  const isFiltering = Boolean(q || tag || mealType || sortBy || order);
  const pageTitle = q
    ? `Search Results for "${q}"`
    : mealType
      ? `${mealType} Recipes`
      : tag
        ? `${tag} Recipes`
        : isTopRatedView
          ? "Top Rated Recipes"
          : isMostPopularView
            ? "Most Popular Recipes"
            : "All Recipes";
  // Assuming a total of 100 recipes and 6 recipes per page
  const pageSize = 6;

  // local state for what the user types
  const [searchInput, setSearchInput] = useState(q);
  // state to remember previous search q
  const [prevQ, setPrevQ] = useState(q);

  // remember q to sync url to external nav (back and forward)
  if (q !== prevQ) {
    setPrevQ(q);
    setSearchInput(q);
  }


  // sync url with the search input when debounced typing settles 
  useEffect(() => {
    const trimmed = searchInput.trim();

    // if input is already matches the url param
    if (trimmed === q) return;

    const timer = setTimeout(() => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);

        if (trimmed) {
          next.set("q", trimmed);
          next.delete("tag");
          next.delete("mealType");
        } else {
          next.delete("q");
        }

        next.set("page", "1");
        return next;
      });
    }, 400);

    // setSearchParams((prev) => {
    //   const next = new URLSearchParams(prev);

    //   if (trimmed) {
    //     next.set("q", trimmed);
    //     next.delete("tag");
    //     next.delete("mealType");

    //   } else {
    //     next.delete("q");
    //   }

    //   next.set("page", "1")
    //   return next;
    // });
    // cancel timer if typing continues or q changes
    return () => clearTimeout(timer)
  }, [searchInput, q, setSearchParams]);

  const params = { page, pageSize, q, tag, sortBy, order, mealType };
  const {
    data,
    isPending,
    isError,
    isPlaceholderData,
    isFetching,
    refetch,
  } = useRecipes(params);

  const {
    data: tags,
    // isPending: isTagsPending,
  } = useRecipeTags();

  const recipeView = useSelector(recipeStore, (state) => state.recipeView);

  const [isAddRecipeModalOpen, setIsAddRecipeModalOpen] = useState(false);

  // const addRecipeMutation = useAddRecipe(params);

  // console.log("TAGS:", tags);
  // console.log("IS ARRAY:", Array.isArray(tags));

  if (isPending) return <RecipeListSkeleton variant={recipeView} />;

  if (isError) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-5 py-6 text-red-950"
        >
          <p className="font-serif text-xl">We couldn’t load the recipes.</p>
          <p className="mt-1 text-sm text-red-900">
            Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 inline-flex min-h-10 items-center justify-center rounded-full bg-[#e4381b] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#c92e16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16]"
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  const { total } = data;

  const totalPages = Math.ceil(total / pageSize);

  

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      {!isFiltering && <RecentlyViewedRecipes />}

      <form
        role="search"
        className="flex flex-col gap-4 border-y border-stone-200 py-5"
        onSubmit={
          (event) => event.preventDefault()
          //   {
          //   event.preventDefault();

          //   const params = new URLSearchParams(searchParams);

          //   if (searchInput.trim()) {
          //     params.set("q", searchInput.trim());
          //     params.delete("tag");
          //     params.delete("mealType");
          //   } else {
          //     params.delete("q");
          //   }

          //   params.set("page", "1");

          //   setSearchParams(params);
          // }
        }
      >
        <div className="relative w-full">
          <Search
            aria-hidden="true"
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value);
            }}
            placeholder="Search recipes..."
            aria-label="Search recipes"
            className="min-h-12 w-full rounded-xl border border-stone-300 bg-white py-3 pl-11 pr-4 text-[#292521] outline-none transition placeholder:text-stone-500 focus:border-[#e4381b] focus:ring-2 focus:ring-[#e4381b]/20"
          />

          {/* <button
            type="submit"
            className="bg-black px-4 py-2 rounded-md text-white"
          >
            Search
          </button> */}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <div className="relative w-full sm:w-fit">
            <select
              value={tag}
              onChange={(event) => {
                const selectedValue = event.target.value;
                setSearchInput("");

                setSearchParams((prev) => {
                  const next = new URLSearchParams(prev);

                  if (selectedValue) {
                    next.set("tag", selectedValue);
                    next.delete("q");
                    next.delete("mealType");
                  } else {
                    next.delete("tag");
                  }
                  next.set("page", "1");
                  return next;
                });
              }}
              aria-label="Filter by tag"
              className="min-h-11 w-full appearance-none rounded-xl border border-stone-300 bg-white py-2 pl-4 pr-10 text-sm text-[#292521] outline-none transition focus:border-[#e4381b] focus:ring-2 focus:ring-[#e4381b]/20 sm:w-auto"
            >
              <option value="">All Tags</option>
              {tags?.map((tag) => {
                return (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                );
              })}
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black"
            />
          </div>

          <div className="relative w-full sm:w-fit">
            <select
              value={mealType}
              onChange={(event) => {
                const selectedValue = event.target.value;
                setSearchInput("");

                setSearchParams((prev) => {
                  const next = new URLSearchParams(prev);

                  if (selectedValue) {
                    next.set("mealType", selectedValue);
                    next.delete("q");
                    next.delete("tag");
                  } else {
                    next.delete("mealType");
                  }
                  next.set("page", "1");
                  return next;
                });
              }}
              aria-label="Filter by meal type"
              className="min-h-11 w-full appearance-none rounded-xl border border-stone-300 bg-white py-2 pl-4 pr-10 text-sm text-[#292521] outline-none transition focus:border-[#e4381b] focus:ring-2 focus:ring-[#e4381b]/20 sm:w-auto"
            >
              <option value="">Meal Type</option>
              <option value="Breakfast">Breakfast</option>
              <option value="Lunch">Lunch</option>
              <option value="Dinner">Dinner</option>
              <option value="Snack">Snack</option>
              <option value="Dessert">Dessert</option>
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black"
            />
          </div>

          <div className="relative w-full sm:w-fit">
            <select
              aria-label="Sort recipes by"
              className="min-h-11 w-full appearance-none rounded-xl border border-stone-300 bg-white py-2 pl-4 pr-10 text-sm text-[#292521] outline-none transition focus:border-[#e4381b] focus:ring-2 focus:ring-[#e4381b]/20 sm:w-auto"
              value={sortBy || ""}
              onChange={(event) => {
                const selectedValue = event.target.value;
                setSearchParams((prev) => {
                  const next = new URLSearchParams(prev);

                  if (selectedValue) {
                    next.set("sortBy", selectedValue);
                  } else {
                    next.delete("sortBy");
                  }
                  next.set("page", "1");
                  return next;
                });
              }}
            >
              <option value="">Sort by ...</option>
              <option value="name">Name</option>
              <option value="rating">Rating</option>
              <option value="reviewCount">Most Popular</option>
              <option value="cookTimeMinutes">Cook Time</option>
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black"
            />
          </div>

          <div className="relative w-full sm:w-fit">
            <select
              aria-label="Sort order"
              className="min-h-11 w-full appearance-none rounded-xl border border-stone-300 bg-white py-2 pl-4 pr-10 text-sm text-[#292521] outline-none transition focus:border-[#e4381b] focus:ring-2 focus:ring-[#e4381b]/20 sm:w-auto"
              value={order || ""}
              onChange={(event) => {
                // const params = new URLSearchParams(searchParams);

                // if (event.target.value) {
                //   params.set("order", event.target.value);
                // } else {
                //   params.delete("order");
                // }

                // params.set("page", "1");

                // setSearchParams(params);

                const selectedValue = event.target.value;
                // setSearchInput("");

                setSearchParams((prev) => {
                  const next = new URLSearchParams(prev);

                  if (selectedValue) {
                    next.set("order", selectedValue);
                  } else {
                    next.delete("order");
                  }
                  next.set("page", "1");
                  return next;
                });
              }}
            >
              <option value="">Order ...</option>
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black"
            />
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setSearchParams({});
              }}
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-stone-300 bg-white px-4 text-sm font-semibold text-[#292521] transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-700"
            >
              Clear filters
            </button>

            <button
              type="button"
              onClick={() => setIsAddRecipeModalOpen(true)}
              className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#e4381b] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#c92e16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16]"
            >
              Add Recipe
            </button>
          </div>
          <div className="flex w-fit overflow-hidden rounded-lg border">
            <button
              type="button"
              aria-pressed={recipeView === "grid"}
              onClick={() => {
                if (recipeView !== "grid") {
                  toggleRecipeView();
                }
              }}
              className={`flex items-center gap-2 px-3 py-2 text-sm transition ${
                recipeView === "grid"
                  ? "bg-[#292521] text-white"
                  : "bg-white text-stone-700 hover:bg-stone-100"
              }`}
            >
              <Grid2X2 size={18} />
              <span className="hidden sm:block">Grid</span>
            </button>

            <button
              type="button"
              aria-pressed={recipeView === "compact"}
              onClick={() => {
                if (recipeView !== "compact") {
                  toggleRecipeView();
                }
              }}
              className={`flex items-center gap-2 border-l px-3 py-2 text-sm transition ${
                recipeView === "compact"
                  ? "bg-[#292521] text-white"
                  : "bg-white text-stone-700 hover:bg-stone-100"
              }`}
            >
              <List size={18} />
              <span className="hidden sm:block">Compact</span>
            </button>
          </div>
        </div>
      </form>
      <AddRecipeModal
        isOpen={isAddRecipeModalOpen}
        onClose={() => setIsAddRecipeModalOpen(false)}
        // addRecipeMutation={addRecipeMutation}
        params={params}
      />

      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e4381b]">
            {isFiltering ? "Your search" : "Find your next favorite"}
          </p>
          <h1 className="mt-1 font-serif text-2xl tracking-tight text-[#292521] sm:text-3xl">
            {pageTitle}
          </h1>
        </div>
        {isFetching && (
          <p className="text-sm text-stone-500" aria-live="polite">
            Updating results…
          </p>
        )}
      </header>

      <div
        className={
          recipeView === "grid"
            ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            : "grid grid-cols-1 gap-4"
        }
      >
        {data.recipes.length > 0 ? (
          data.recipes.map((recipe) => (
            <RecipeEditorialCard
              key={recipe.id}
              recipe={recipe}
              variant={recipeView}
            />
          ))
        ) : (
          <div className="col-span-full border border-stone-200 bg-stone-50 px-5 py-8 text-center">
            <h2 className="font-serif text-xl text-[#292521]">
              {isFiltering
                ? "No recipes match those filters"
                : "No recipes found"}
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Try a different search or adjust your filters.
            </p>
            {isFiltering && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearchParams({});
                }}
                className="mt-4 inline-flex min-h-10 items-center justify-center rounded-full bg-[#e4381b] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#c92e16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16]"
              >
                Clear search and filters
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-stone-200 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p className="text-sm font-medium text-stone-600">
          Page <span className="font-semibold text-[#292521]">{page}</span> of{" "}
          <span className="font-semibold text-[#292521]">{totalPages}</span>
        </p>
        <div className="flex gap-2">
          <button
            disabled={page === 1}
            className="inline-flex min-h-10 items-center justify-center rounded-full border border-stone-300 bg-white px-5 text-sm font-semibold text-[#292521] transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-700 disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() =>
              setSearchParams((old) => {
                const params = new URLSearchParams(old);
                const newPage = Math.max(page - 1, 1);
                params.set("page", newPage.toString());
                return params;
              })
            }
          >
            Previous page
          </button>
          <button
            onClick={() => {
              if (!isPlaceholderData) {
                setSearchParams((old) => {
                  const params = new URLSearchParams(old);
                  const currentPage = parseInt(old.get("page") || "1");
                  if (currentPage >= totalPages) return params;
                  params.set("page", (currentPage + 1).toString());

                  return params;
                });
              }
            }}
            className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#e4381b] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#c92e16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={page >= totalPages || isPlaceholderData || isFetching}
          >
            Next page
          </button>
        </div>
      </div>
    </section>
  );
}
