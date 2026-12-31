import { useState } from "react";
import { useSelector } from "@tanstack/react-store";
import {
  BookmarkIcon,
  Clock3,
  Flame,
  Star,
  UsersRound,
} from "lucide-react";
import { useRecipeAuthor } from "../queries/use-recipe-author";
import type { Recipe } from "../types/recipe.types";
import { recipeStore, toggleSavedRecipe } from "../store/recipe-ui-store";
import { RecipeImage } from "./recipe-image";
import { difficultyClassName } from "./recipe-style-helpers";

type RecipeDetailsCardProps = {
  recipe: Recipe;
};

export default function RecipeDetailsCard({
  recipe,
}: RecipeDetailsCardProps) {
  const [checkedIngredients, setCheckedIngredients] = useState<string[]>([]);
  const isSaved = useSelector(
    recipeStore,
    (state) => state.savedRecipeIds.includes(recipe.id),
  );
  const { data: author, isError: isAuthorError } = useRecipeAuthor(
    recipe.userId,
    recipe.userId > 0,
  );

  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
  const ingredientCount = recipe.ingredients.length;
  const checkedCount = checkedIngredients.length;
  const progress =
    ingredientCount === 0 ? 0 : (checkedCount / ingredientCount) * 100;
  const reviewLabel = `${recipe.reviewCount} ${
    recipe.reviewCount === 1 ? "review" : "reviews"
  }`;
  const filledStars = Math.round(recipe.rating);
  const authorText = author
    ? `By ${author.firstName} ${author.lastName}`
    : isAuthorError || recipe.userId <= 0
      ? "Author details unavailable"
      : "Loading author…";

  const recipeFacts = [
    { label: "Prep time", value: `${recipe.prepTimeMinutes} min`, Icon: Clock3 },
    { label: "Cook time", value: `${recipe.cookTimeMinutes} min`, Icon: Flame },
    { label: "Total time", value: `${totalTime} min`, Icon: Clock3 },
    { label: "Servings", value: String(recipe.servings), Icon: UsersRound },
    {
      label: "Calories",
      value: `${recipe.caloriesPerServing} kcal`,
      Icon: Flame,
    },
  ];

  const handleCheckboxChange = (ingredient: string) => {
    setCheckedIngredients((previous) =>
      previous.includes(ingredient)
        ? previous.filter((item) => item !== ingredient)
        : [...previous, ingredient],
    );
  };

  return (
    <div className="w-full">
      <article className="space-y-8">
        <section className="grid overflow-hidden rounded-3xl bg-white shadow-md lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div className="relative aspect-4/3 bg-stone-100 lg:aspect-auto lg:min-h-136">
            <RecipeImage
              src={recipe.image}
              alt={recipe.name}
              loading="eager"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>

          <div className="flex min-w-0 flex-col gap-5 p-5 sm:p-8 lg:gap-6 lg:p-10">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex max-w-full rounded-full bg-[#fff3ef] px-3 py-1 text-xs font-semibold text-[#8f2d1b] shadow-sm">
                    {recipe.cuisine}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${difficultyClassName(recipe.difficulty)}`}
                  >
                    {recipe.difficulty}
                  </span>
                </div>
                <h1 className="mt-4 wrap-break-word font-serif text-3xl leading-tight tracking-tight text-[#292521] sm:text-4xl">
                  {recipe.name}
                </h1>
              </div>

              <button
                type="button"
                aria-label={isSaved ? "Remove from saved recipes" : "Save recipe"}
                aria-pressed={isSaved}
                onClick={() => toggleSavedRecipe(recipe.id)}
                className="grid size-11 shrink-0 place-items-center rounded-full bg-[#fcfaf8] text-[#292521] shadow-sm transition-colors hover:bg-[#fff3ef] hover:text-[#c92e16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16]"
              >
                <BookmarkIcon
                  aria-hidden="true"
                  size={20}
                  fill={isSaved ? "currentColor" : "none"}
                />
              </button>
            </div>

            <p
              aria-live="polite"
              className="min-h-5 text-sm font-medium text-stone-600"
            >
              {authorText}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <div
                role="img"
                aria-label={`Rated ${recipe.rating.toFixed(1)} out of 5 stars from ${reviewLabel}`}
                className="flex items-center gap-1 text-sm text-stone-700"
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    aria-hidden="true"
                    size={16}
                    fill={index < filledStars ? "currentColor" : "none"}
                    className={
                      index < filledStars ? "text-amber-500" : "text-stone-300"
                    }
                  />
                ))}
                <span className="ml-1 font-semibold text-[#292521]">
                  {recipe.rating.toFixed(1)}
                </span>
              </div>
              <span className="text-sm text-stone-500">
                {recipe.reviewCount}{" "}
                {recipe.reviewCount === 1 ? "review" : "reviews"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {recipeFacts.map(({ label, value, Icon }) => (
                <div
                  key={label}
                  className="rounded-xl bg-[#fcfaf8] p-3 shadow-sm"
                >
                  <div className="flex items-center gap-2 text-stone-500">
                    <Icon aria-hidden="true" size={15} />
                    <p className="text-xs font-medium">{label}</p>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#292521]">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <section
            aria-labelledby="recipe-ingredients-heading"
            className="rounded-2xl bg-[#fcfaf8] p-5 shadow-sm sm:p-7"
          >
            <header className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e4381b]">
                  Get ready
                </p>
                <h2
                  id="recipe-ingredients-heading"
                  className="mt-1 font-serif text-2xl text-[#292521]"
                >
                  Ingredients
                </h2>
              </div>
              <p
                aria-live="polite"
                className="text-sm font-medium text-stone-600"
              >
                {checkedCount} of {ingredientCount} checked
              </p>
            </header>

            {ingredientCount > 0 && (
              <div
                role="progressbar"
                aria-label="Ingredients checked"
                aria-valuemin={0}
                aria-valuemax={ingredientCount}
                aria-valuenow={checkedCount}
                className="mt-4 h-2 overflow-hidden rounded-full bg-stone-100"
              >
                <div
                  className="h-full rounded-full bg-[#e4381b] transition-[width]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            <ul className="mt-5 space-y-2">
              {recipe.ingredients.map((ingredient, index) => {
                const isChecked = checkedIngredients.includes(ingredient);
                const checkboxId = `recipe-${recipe.id}-ingredient-${index}`;

                return (
                  <li key={`${ingredient}-${index}`}>
                    <label
                      htmlFor={checkboxId}
                      className="flex min-h-12 cursor-pointer items-start gap-3 rounded-xl bg-white px-3 py-3 shadow-sm transition-colors hover:bg-stone-100"
                    >
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleCheckboxChange(ingredient)}
                        className="mt-0.5 size-4 accent-[#e4381b]"
                      />
                      <span
                        className={`text-sm leading-5 ${
                          isChecked
                            ? "text-stone-400 line-through"
                            : "text-stone-700"
                        }`}
                      >
                        {ingredient}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>

          <section
            aria-labelledby="recipe-instructions-heading"
            className="rounded-2xl bg-[#fcfaf8] p-5 shadow-sm sm:p-7"
          >
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e4381b]">
              Step by step
            </p>
            <h2
              id="recipe-instructions-heading"
              className="mt-1 font-serif text-2xl text-[#292521]"
            >
              Instructions
            </h2>
            <ol
              aria-label="Instructions"
              className="mt-5 space-y-4"
            >
              {recipe.instructions.map((instruction, index) => (
                <li
                  key={`${instruction}-${index}`}
                  className="flex items-start gap-3"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fff3ef] text-sm font-semibold text-[#8f2d1b]"
                  >
                    {index + 1}
                  </span>
                  <p className="pt-1 text-sm leading-6 text-stone-700">
                    {instruction}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {(recipe.mealType.length > 0 || recipe.tags.length > 0) && (
          <section className="grid gap-6 rounded-2xl bg-[#fcfaf8] p-5 shadow-sm sm:grid-cols-2">
            {recipe.mealType.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-[#292521]">
                  Meal types
                </h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {recipe.mealType.map((meal) => (
                    <span
                      key={meal}
                      className="rounded-full bg-white px-3 py-1 text-sm text-stone-700 shadow-sm"
                    >
                      {meal}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {recipe.tags.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-[#292521]">Tags</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {recipe.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#fff3ef] px-3 py-1 text-sm text-[#8f2d1b] shadow-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </article>
    </div>
  );
}
