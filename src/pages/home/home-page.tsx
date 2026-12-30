import { QuickMeal } from "../../features/recipes/components/quick-meal";
import AboutSection from "./components/about-section";
import Category from "./components/category";
import HomeHero from "./components/home-hero";
import Newsletter from "./components/newsletter";
import PopularRecipes from "./components/popular-recipes";
import TopRatedRecipes from "./components/top-rated-recipes";
import Writers from "./components/writers";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <HomeHero />
      <Category />
      <QuickMeal />
      <TopRatedRecipes />
      <PopularRecipes />
      <Writers />
      <AboutSection />
      <Newsletter />
    </div>
  );
}
