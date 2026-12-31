import { recipeStore } from "../store/recipe-ui-store";
import { useRecentlyViewedRecipes } from "../queries/use-recently-viewed-recipes";

import { RecipeEditorialCard } from "./recipe-editorial-card";
import { useSelector } from "@tanstack/react-store";
import { LoadingIndicator } from "../../../shared/components/loading-indicator";
import { ErrorState } from "../../../shared/components/error-state";

export default function RecentlyViewedRecipes() {
  const recentlyViewedRecipes = useSelector(
    recipeStore,
    (state) => state.recentlyViewedRecipeIds,
  );

  const queries = useRecentlyViewedRecipes(recentlyViewedRecipes);
  const recipes = queries
    .map((query) => query.data)
    .filter((recipe) => recipe !== undefined);

  // console.log("Recently Viewed Recipes",recipes)

  const isLoading = queries.some((query) => query.isPending);
  const hasError = queries.some((query) => query.isError);

  const recipeView = useSelector(recipeStore, (state) => state.recipeView); 
  
  if (recentlyViewedRecipes.length === 0) {
    return null;
  }
  if (isLoading) return <LoadingIndicator />;
  if (hasError) return <ErrorState />;

  

  return (
    <section
      aria-labelledby="recently-viewed-heading"
      className="space-y-4"
    >
      <header className="border-b border-stone-300 pb-3">
        <h2
          id="recently-viewed-heading"
          className="font-serif text-xl tracking-tight text-[#292521] sm:text-2xl"
        >
          Recently Viewed
        </h2>
      </header>
      <div
        className={
          recipeView === "grid"
            ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            : "grid grid-cols-1 gap-4"
        }
      >
        {recipes.map((recipe) => (
          <RecipeEditorialCard
            key={recipe.id}
            recipe={recipe}
            variant={recipeView}
          />
        ))}
      </div>
    </section>
  );
}
