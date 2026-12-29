import { BookmarkIcon, Star } from "lucide-react";
import { useSelector } from "@tanstack/react-store";
import fallbackRecipeImage from "../../../assets/fallback-recipe-image.webp";
import { useRecipeAuthor } from "../queries/use-recipe-author";
import { recipeStore, toggleSavedRecipe } from "../store/recipe-ui-store";
import type { Recipe } from "../types/recipe.types";
import { Card } from "./Card";
import RecipeLink from "./recipe-link";

type RecipeEditorialCardProps = {
  recipe: Recipe;
  variant: "grid" | "compact";
};

function difficultyClassName(difficulty: string) {
  switch (difficulty.toLowerCase()) {
    case "easy":
      return "bg-emerald-600 text-white";
    case "medium":
      return "bg-amber-500 text-amber-950 ring-1 ring-amber-700/50";
    case "hard":
      return "bg-rose-600 text-white";
    default:
      return "bg-slate-700 text-white";
  }
}

export function RecipeEditorialCard({
  recipe,
  variant,
}: RecipeEditorialCardProps) {
  const isSaved = useSelector(
    recipeStore,
    (state) => state.savedRecipeIds.includes(recipe.id),
  );
  const { data: author, isError: isAuthorError } = useRecipeAuthor(
    recipe.userId,
  );
  const imageLayout =
    variant === "grid"
      ? "aspect-[4/3] w-full"
      : "aspect-square w-28 shrink-0 sm:w-36 md:w-40";
  const cardLayout =
    variant === "grid" ? "flex flex-col" : "flex flex-row";
  const authorText = author
    ? `By ${author.firstName} ${author.lastName}`
    : isAuthorError
      ? "Author unavailable"
      : "Loading author…";
  const reviewLabel = `${recipe.reviewCount} ${
    recipe.reviewCount === 1 ? "review" : "reviews"
  }`;
  const filledStars = Math.round(recipe.rating);

  return (
    <Card className="relative w-full min-w-0 border border-stone-200 shadow-sm transition-shadow hover:shadow-md">
      <div className={cardLayout}>
        <div className={`relative overflow-hidden bg-slate-100 ${imageLayout}`}>
          <RecipeLink
            recipeId={recipe.id}
            to={`/recipes/${recipe.id}`}
            aria-label={`View ${recipe.name} recipe`}
            className="group absolute inset-0 block"
          >
            <img
              src={recipe.image}
              alt={recipe.name}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = fallbackRecipeImage;
              }}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </RecipeLink>
          <span
            className={`pointer-events-none absolute right-3 top-3 rounded-sm px-2 py-1 text-[0.6rem] font-bold uppercase tracking-[0.12em] shadow-sm ${difficultyClassName(recipe.difficulty)}`}
          >
            {recipe.difficulty}
          </span>
          <button
            type="button"
            aria-label={isSaved ? "Remove from saved recipes" : "Save recipe"}
            className="absolute left-3 top-3 grid size-9 place-items-center rounded-full bg-white/95 text-[#292521] shadow-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16]"
            onClick={() => toggleSavedRecipe(recipe.id)}
          >
            <BookmarkIcon
              aria-hidden="true"
              size={19}
              fill={isSaved ? "currentColor" : "none"}
            />
          </button>
        </div>

        <div className="min-w-0 p-3 sm:p-4">
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.15em] text-[#e4381b]">
            {recipe.prepTimeMinutes} min prep
          </p>
          <RecipeLink
            recipeId={recipe.id}
            to={`/recipes/${recipe.id}`}
            className="mt-1 block text-[#292521] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16]"
          >
            <h3 className="line-clamp-2 font-serif text-lg leading-tight sm:text-xl">
              {recipe.name}
            </h3>
          </RecipeLink>
          <p className="mt-2 truncate text-xs font-medium text-slate-700">
            {authorText}
          </p>
          <div
            role="img"
            aria-label={`Rated ${recipe.rating.toFixed(1)} out of 5 stars from ${reviewLabel}`}
            className="mt-2 flex items-center gap-1 text-xs text-slate-700"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <Star
                key={index}
                aria-hidden="true"
                size={13}
                fill={index < filledStars ? "currentColor" : "none"}
                className={
                  index < filledStars ? "text-amber-500" : "text-slate-300"
                }
              />
            ))}
            <span className="ml-1">({recipe.reviewCount})</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
