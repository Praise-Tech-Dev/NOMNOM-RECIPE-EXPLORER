import { Link } from "react-router-dom";
import {
  RecipeCarousel,
  RecipeCarouselSkeleton,
} from "../../../features/recipes/components/recipe-carousel";
import { useRecipes } from "../../../features/recipes/queries/use-recipes";

const mostReviewedParams = {
  page: 1,
  pageSize: 8,
  sortBy: "reviewCount",
  order: "desc",
} as const;

const mostReviewedStaleTime = 60_000;

export default function PopularRecipes() {
  const { data, isPending, isError, isFetching, refetch } = useRecipes(
    mostReviewedParams,
    true,
    { staleTime: mostReviewedStaleTime },
  );
  const viewAllLink = (
    <Link
      to="/recipes?sortBy=reviewCount&order=desc"
      className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#e4381b] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#c92e16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16]"
    >
      View All Most Popular
    </Link>
  );

  return (
    <section
      aria-labelledby="most-reviewed-recipes-heading"
      className="pb-home-section"
    >
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div>
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e4381b]">
            Most Popular
          </p>
          <h2
            id="most-reviewed-recipes-heading"
            className="mt-1 font-serif text-2xl tracking-tight text-[#292521] sm:text-3xl"
          >
            Most Popular Recipes
          </h2>
        </div>
        {viewAllLink}
      </header>

      {isError && data && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <p>Couldn’t refresh the reviews. Showing the last loaded recipes.</p>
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

      {isPending && !data ? (
        <RecipeCarouselSkeleton label="Most Reviewed recipes" />
      ) : isError && !data ? (
        <div
          role="alert"
          className="mt-4 border border-red-200 bg-red-50 px-4 py-5 text-sm text-red-900"
        >
          <p>We couldn’t load the most-popular recipes.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="mt-3 min-h-10 rounded-full bg-[#e4381b] px-4 font-semibold text-white transition-colors hover:bg-[#c92e16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16] disabled:cursor-wait disabled:opacity-60"
          >
            {isFetching ? "Trying again…" : "Try again"}
          </button>
        </div>
      ) : data?.recipes.length ? (
        <div className="mt-4">
          <RecipeCarousel
            label="Most Reviewed recipes"
            recipes={data.recipes}
          />
        </div>
      ) : (
        <p className="mt-4 border border-stone-200 bg-stone-50 px-4 py-6 text-sm text-slate-600">
          No reviewed recipes are available yet.
        </p>
      )}
    </section>
  );
}
