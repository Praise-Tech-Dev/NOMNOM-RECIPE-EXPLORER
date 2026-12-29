import { Star } from "lucide-react";
import fallbackRecipeImage from "../../../assets/fallback-recipe-image.webp";
import { useRecipeAuthor } from "../queries/use-recipe-author";
import RecipeLink from "./recipe-link";
import type { Recipe } from "../types/recipe.types";

type HeroRecipeSectionProps = {
  recipe: Recipe;
};

export default function HeroRecipeSection({
  recipe,
}: HeroRecipeSectionProps) {
  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
  const reviewLabel = `${recipe.reviewCount} ${
    recipe.reviewCount === 1 ? "review" : "reviews"
  }`;
  const filledStars = Math.round(recipe.rating);
  const { data: author, isError: isAuthorError } = useRecipeAuthor(
    recipe.userId,
  );
  const invitingCopy = `Tired of bland meals? Learn how to make ${
    recipe.name
  } at home, with the bold flavours of ${
    recipe.cuisine
  } cooking and seasoning that brings every bite to life. A delicious idea for your next meal.`;

  return (
    <section
      aria-labelledby="featured-recipe-title"
      className="w-full py-8 sm:pt-10 sm:pb-15"
    >
      <div className="grid items-center gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-8">
        <RecipeLink
          recipeId={recipe.id}
          to={`/recipes/${recipe.id}`}
          aria-label={`View ${recipe.name} recipe`}
          className="group relative block aspect-4/3 w-full overflow-hidden bg-slate-100"
        >
          <img
            src={recipe.image}
            alt={recipe.name}
            loading="eager"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = fallbackRecipeImage;
            }}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </RecipeLink>

        <div className="flex flex-col justify-center lg:py-6">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e4381b]">
            Top-rated recipe
          </p>
          <h1
            id="featured-recipe-title"
            className="mt-2 font-serif text-3xl leading-[1.08] tracking-tight text-[#292521] sm:text-4xl lg:text-5xl xl:text-[3.25rem]"
          >
            {recipe.name}
          </h1>

          <div
            aria-live="polite"
            className="mt-2 min-h-5 text-xs font-semibold text-slate-800 sm:text-sm"
          >
            {author && (
              <>
                By {author.firstName} {author.lastName}
              </>
            )}
            {isAuthorError && "Author details unavailable"}
          </div>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 lg:text-base lg:leading-7">
            {invitingCopy}
          </p>

          <div
            role="img"
            className="mt-3 flex items-center gap-1 text-sm text-slate-600"
            aria-label={`Rated ${recipe.rating.toFixed(1)} out of 5 stars from ${reviewLabel}`}
          >
            {Array.from({ length: 5 }, (_, index) => (
              <Star
                key={index}
                aria-hidden="true"
                size={15}
                fill={index < filledStars ? "currentColor" : "none"}
                className={
                  index < filledStars ? "text-amber-500" : "text-slate-300"
                }
              />
            ))}
            <span className="ml-1">({recipe.reviewCount})</span>
          </div>

          <RecipeLink
            recipeId={recipe.id}
            to={`/recipes/${recipe.id}`}
            className="mt-4 inline-flex min-h-10 w-fit items-center justify-center rounded-full bg-[#e4381b] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#c92e16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16]"
          >
            View Recipe
          </RecipeLink>

          <ul
            aria-label="Recipe details"
            className="mt-4 flex flex-wrap gap-2 text-xs text-slate-700"
          >
            <li className="rounded-full border border-orange-100 bg-orange-50/80 px-3 py-1.5">
              {recipe.cuisine}
            </li>
            <li className="rounded-full border border-orange-100 bg-orange-50/80 px-3 py-1.5">
              {totalTime} min
            </li>
            <li className="rounded-full border border-orange-100 bg-orange-50/80 px-3 py-1.5">
              Serves {recipe.servings}
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
