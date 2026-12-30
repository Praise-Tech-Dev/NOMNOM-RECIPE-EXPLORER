import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Recipe } from "../types/recipe.types";
import { RecipeEditorialCard } from "./recipe-editorial-card";

type RecipeCarouselProps = {
  label: string;
  recipes: Recipe[];
};

const carouselButtonClassName =
  "grid size-10 place-items-center rounded-full border border-stone-200 bg-white text-stone-400 shadow-sm transition-colors hover:border-stone-600 hover:bg-stone-100 hover:text-stone-950 hover:shadow-md focus:border-stone-600 focus:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-700 active:border-stone-900 active:bg-stone-900 active:text-white disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-white disabled:text-stone-300 disabled:shadow-none lg:pointer-events-auto lg:size-11";

export function RecipeCarouselSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-label={`Loading ${label.toLowerCase()}`}
      className="mt-4 flex gap-4 overflow-hidden"
    >
      <span className="sr-only">Loading {label.toLowerCase()}</span>
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="w-[84%] shrink-0 snap-start animate-pulse bg-slate-200 sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]"
        >
          <div className="aspect-4/3 bg-slate-300" />
          <div className="space-y-3 p-4">
            <div className="h-3 w-16 bg-slate-300" />
            <div className="h-5 w-4/5 bg-slate-300" />
            <div className="h-3 w-2/3 bg-slate-300" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RecipeCarousel({
  label,
  recipes,
}: RecipeCarouselProps) {
  const trackId = useId();
  const trackRef = useRef<HTMLUListElement>(null);
  const [canScrollPrevious, setCanScrollPrevious] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const updateScrollControls = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = track.scrollWidth - track.clientWidth;
    setCanScrollPrevious(track.scrollLeft > 1);
    setCanScrollNext(track.scrollLeft < maxScroll - 1);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    track.scrollLeft = 0;
    updateScrollControls();
    track.addEventListener("scroll", updateScrollControls, { passive: true });
    window.addEventListener("resize", updateScrollControls);

    return () => {
      track.removeEventListener("scroll", updateScrollControls);
      window.removeEventListener("resize", updateScrollControls);
    };
  }, [recipes, updateScrollControls]);

  const scrollByCard = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.querySelector<HTMLElement>("[data-carousel-card]");
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const distance = firstCard
      ? firstCard.getBoundingClientRect().width + gap
      : track.clientWidth;

    track.scrollBy({ left: direction * distance });
  };

  return (
    <div>
      <div className="relative">
        <div
          role="group"
          aria-label={`${label} controls`}
          className="mb-2 flex justify-end gap-2 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-1/2 lg:z-10 lg:mb-0 lg:-translate-y-1/2 lg:justify-between"
        >
          <p className="mr-auto self-center text-xs font-medium text-stone-500 lg:hidden">
            Swipe to explore
          </p>
          <button
            type="button"
            aria-label={`Previous ${label}`}
            aria-controls={trackId}
            disabled={!canScrollPrevious}
            onClick={() => scrollByCard(-1)}
            className={`${carouselButtonClassName} lg:-translate-x-1/2`}
          >
            <ChevronLeft aria-hidden="true" size={18} />
          </button>
          <button
            type="button"
            aria-label={`Next ${label}`}
            aria-controls={trackId}
            disabled={!canScrollNext}
            onClick={() => scrollByCard(1)}
            className={`${carouselButtonClassName} lg:translate-x-1/2`}
          >
            <ChevronRight aria-hidden="true" size={18} />
          </button>
        </div>

        <div
          role="region"
          aria-label={label}
          aria-roledescription="carousel"
          className="overflow-hidden"
        >
          <ul
            id={trackId}
            ref={trackRef}
            className="scrollbar-hidden flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-smooth px-2 py-2 motion-reduce:scroll-auto"
          >
            {recipes.map((recipe) => (
              <li
                key={recipe.id}
                data-carousel-card
                className="w-[84%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]"
              >
                <RecipeEditorialCard recipe={recipe} variant="grid" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
