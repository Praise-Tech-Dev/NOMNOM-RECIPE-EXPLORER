import { MealTypeCategoryCard } from "../../../features/recipes/components/meal-type-category-card";

const featuredMealTypes = ["Breakfast", "Lunch", "Dinner"] as const;

export default function Category() {
  return (
    <section
      aria-labelledby="browse-meal-types-heading"
      className="border-t border-stone-300 pt-home-section"
    >
      <h2 id="browse-meal-types-heading" className="sr-only">
        Browse recipes by meal type
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
        {featuredMealTypes.map((mealType) => (
          <MealTypeCategoryCard key={mealType} mealType={mealType} />
        ))}
      </div>
    </section>
  );
}
