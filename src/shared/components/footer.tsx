import { Link } from "react-router-dom";
import { openSavedRecipeDrawer } from "../../features/recipes/store/recipe-ui-store";

const currentYear = new Date().getFullYear();

const footerLinkClassName =
  "transition-colors underline-offset-4 hover:text-white hover:underline focus-visible:text-white focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

const scrollToPageStart = () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
};

export default function Footer() {
  return (
    <footer className="bg-[#22211f] text-stone-100">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-9 px-4 py-11 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:gap-10 lg:px-8 lg:py-14">
        <div>
          <Link
            to="/"
            onClick={scrollToPageStart}
            className="inline-block font-serif text-2xl font-bold italic text-[#f04426] transition-colors hover:text-[#ff6549] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            NomNom
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-stone-300">
            Find recipes to inspire your next meal, explore reader favorites,
            and keep the dishes you love close at hand.
          </p>
        </div>

        <nav aria-label="Quick links">
          <h2 className="font-serif text-lg font-semibold">Quick Links</h2>
          <ul className="mt-4 space-y-3 text-sm text-stone-300">
            <li>
              <Link
                className={footerLinkClassName}
                onClick={scrollToPageStart}
                to="/"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                className={footerLinkClassName}
                onClick={scrollToPageStart}
                to="/recipes"
              >
                Browse Recipes
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={openSavedRecipeDrawer}
                className="text-left transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Saved Recipes
              </button>
            </li>
          </ul>
        </nav>

        <nav aria-label="Recipe collections">
          <h2 className="font-serif text-lg font-semibold">Recipe Collections</h2>
          <ul className="mt-4 space-y-3 text-sm text-stone-300">
            <li>
              <Link
                className={footerLinkClassName}
                onClick={scrollToPageStart}
                to="/recipes?sortBy=rating&order=desc"
              >
                Top Rated Recipes
              </Link>
            </li>
            <li>
              <Link
                className={footerLinkClassName}
                onClick={scrollToPageStart}
                to="/recipes?sortBy=reviewCount&order=desc"
              >
                Most Popular Recipes
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="font-serif text-lg font-semibold">Recipe Data</h2>
          <p className="mt-4 text-sm leading-6 text-stone-300">
            Recipe details, ratings, reviews, and images are provided by
            DummyJSON. Saved recipes are kept in this browser.
          </p>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-stone-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {currentYear} NomNom. All rights reserved.</p>
          <p>Made for curious home cooks.</p>
        </div>
      </div>
    </footer>
  );
}