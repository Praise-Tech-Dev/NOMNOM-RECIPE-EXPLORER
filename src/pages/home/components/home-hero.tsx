
import { useRecipes } from "../../../features/recipes/queries/use-recipes";
import HeroRecipeSection from "../../../features/recipes/components/hero-recipe";

export default function HomeHero() {
  const { data, isPending, isError, isFetching, refetch } = useRecipes({
    page: 1,
    pageSize: 1,
    sortBy: "rating",
    order: "desc",
  });

  if (isPending && !data) {
    return (
      <section
        aria-labelledby="featured-recipe-heading"
        aria-busy="true"
        className="w-full py-8 sm:py-10"
      >
        <h1 id="featured-recipe-heading" className="sr-only">
          Featured recipe
        </h1>
        <div
          role="status"
          className="grid animate-pulse gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-center lg:gap-8"
        >
          <span className="sr-only">Loading featured recipe</span>
          <div aria-hidden="true" className="aspect-4/3 bg-slate-200" />
          <div
            aria-hidden="true"
            className="flex flex-col justify-center gap-5 py-2 lg:py-6"
          >
            <div className="h-3 w-32 rounded bg-slate-200" />
            <div className="h-10 w-4/5 rounded bg-slate-200" />
            <div className="h-4 w-full max-w-sm rounded bg-slate-200" />
            <div className="h-11 w-36 rounded-full bg-slate-200" />
          </div>
        </div>
      </section>
    );
  }

  if (isError && !data) {
    return (
      <section
        aria-labelledby="featured-recipe-heading"
        className="w-full py-8 sm:py-10"
      >
        <div
          role="alert"
          className="bg-white py-6 sm:py-10"
        >
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e4381b]">
            Featured recipe
          </p>
          <h1
            id="featured-recipe-heading"
            className="mt-2 font-serif text-2xl leading-[1.08] tracking-tight text-[#292521] sm:text-3xl"
          >
            We couldn’t load a recipe right now.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
            Please check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="mt-5 inline-flex min-h-10 items-center justify-center rounded-full bg-[#e4381b] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#c92e16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c92e16] disabled:cursor-wait disabled:opacity-60"
          >
            {isFetching ? "Trying again…" : "Try again"}
          </button>
        </div>
      </section>
    );
  }

  const recipe = data?.recipes[0];

  if (!recipe) {
    return (
      <section
        aria-labelledby="featured-recipe-heading"
        className="w-full py-8 sm:py-10"
      >
        <div className="bg-white py-6 sm:py-10">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e4381b]">
            Featured recipe
          </p>
          <h1
            id="featured-recipe-heading"
            className="mt-2 font-serif text-2xl leading-[1.08] tracking-tight text-[#292521] sm:text-3xl"
          >
            No recipes are available right now.
          </h1>
        </div>
      </section>
    );
  }

  return (
    <HeroRecipeSection recipe={recipe} />
  );
}
