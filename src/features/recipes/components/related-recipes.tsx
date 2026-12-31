import { Link } from "react-router-dom";
import { useRelatedRecipes } from "../queries/use-related-recipes";
import type { Recipe } from "../types/recipe.types";
import { RecipeEditorialCard } from "./recipe-editorial-card";

type RelatedRecipesProps = {
  recipe: Recipe;
};

const skeletonCardCount = 4;

function RelatedRecipesSkeleton() {
  return (
    <section
      aria-labelledby="related-recipes-heading"
      className="border-t border-stone-300 pt-home-section"
    >
      <header className="mb-4">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e4381b]">
          You might also like
        </p>
        <h2
          id="related-recipes-heading"
          className="mt-1 font-serif text-2xl tracking-tight text-[#292521] sm:text-3xl"
        >
          Related Recipes
        </h2>
      </header>
      <div
        role="status"
        aria-label="Loading related recipes"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <span className="sr-only">Loading related recipes</span>
        {Array.from({ length: skeletonCardCount }, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="animate-pulse overflow-hidden rounded-xl bg-white shadow-sm"
          >
            <div className="aspect-4/3 bg-stone-200" />
            <div className="space-y-3 p-4">
              <div className="h-3 w-20 rounded-full bg-orange-100" />
              <div className="h-5 w-4/5 rounded bg-stone-200" />
              <div className="h-3 w-2/3 rounded-full bg-stone-100" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function RelatedRecipes({ recipe }: RelatedRecipesProps) {
  const {
    recipes: relatedRecipes,
    hasError,
    hasTags,
    isPending,
    retry,
  } = useRelatedRecipes(recipe);

  if (relatedRecipes.length === 0 && isPending) {
    return <RelatedRecipesSkeleton />;
  }

  return (
    <section
      aria-labelledby="related-recipes-heading"
      className="border-t border-stone-300 pt-home-section"
    >
      <header className="mb-4">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e4381b]">
          You might also like
        </p>
        <h2
          id="related-recipes-heading"
          className="mt-1 font-serif text-2xl tracking-tight text-[#292521] sm:text-3xl"
        >
          Related Recipes
        </h2>
      </header>

      {hasError && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <p>Some related recipes could not be loaded.</p>
          <button
            type="button"
            onClick={retry}
            className="min-h-9 rounded-full border border-amber-700 px-4 font-semibold transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
          >
            Try again
          </button>
        </div>
      )}

      {relatedRecipes.length > 0 ? (
        <>
          {isPending && (
            <p className="mb-3 text-sm text-stone-500" aria-live="polite">
              Finding more recipes…
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedRecipes.map((relatedRecipe) => (
              <RecipeEditorialCard
                key={relatedRecipe.id}
                recipe={relatedRecipe}
                variant="grid"
              />
            ))}
          </div>
        </>
      ) : hasError ? null : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#fcfaf8] px-5 py-5 shadow-sm">
          <div>
            <p className="font-medium text-[#292521]">
              {hasTags
                ? "No similar recipes found yet."
                : "This recipe has no tags for finding similar recipes."}
            </p>
            <p className="mt-1 text-sm text-stone-600">
              Browse the collection to find something else to cook.
            </p>
          </div>
          <Link
            to="/recipes"
            className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#e4381b] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#c92e16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16]"
          >
            Browse recipes
          </Link>
        </div>
      )}
    </section>
  );
}
