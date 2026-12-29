import { Link } from "react-router-dom";
import fallbackRecipeImage from "../../../assets/fallback-recipe-image.webp";
import { useRecipes } from "../queries/use-recipes";

type MealTypeCategoryCardProps = {
  mealType: string;
};

export function MealTypeCategoryCard({
  mealType,
}: MealTypeCategoryCardProps) {
  const { data, isPending, isError, isFetching, refetch } = useRecipes({
    page: 1,
    pageSize: 1,
    mealType,
  });
  const recipe = data?.recipes[0];
  const cardClassName =
    "relative block aspect-[4/3] w-full overflow-hidden rounded-sm bg-slate-100";

  if (isPending && !data) {
    return (
      <div
        role="status"
        aria-label={`Loading ${mealType} recipes`}
        className={`${cardClassName} animate-pulse`}
      >
        <span className="absolute inset-0 bg-slate-200" aria-hidden="true" />
      </div>
    );
  }

  if (isError && !data) {
    return (
      <div
        role="alert"
        className={`${cardClassName} flex flex-col items-center justify-center gap-3 p-5 text-center`}
      >
        <h3 className="font-serif text-xl text-[#292521]">{mealType}</h3>
        <p className="text-sm text-slate-600">
          Couldn’t load a matching recipe.
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="min-h-10 rounded-full bg-[#e4381b] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#c92e16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16] disabled:cursor-wait disabled:opacity-60"
        >
          {isFetching ? "Trying again…" : "Try again"}
        </button>
      </div>
    );
  }

  const image = recipe?.image ?? fallbackRecipeImage;

  return (
    <Link
      to={`/recipes?mealType=${encodeURIComponent(mealType)}`}
      aria-label={`Browse ${mealType} recipes`}
      className={`${cardClassName} group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c92e16]`}
    >
      <img
        src={image}
        alt=""
        loading="lazy"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = fallbackRecipeImage;
        }}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-4 bottom-4 bg-white/95 px-3 py-3 text-center shadow-sm sm:inset-x-6 sm:bottom-6"
      >
        <span className="block text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#e4381b]">
          Browse by meal
        </span>
        <h3 className="mt-1 font-serif text-xl leading-tight text-[#292521] sm:text-2xl">
          {mealType}
        </h3>
      </span>
    </Link>
  );
}
