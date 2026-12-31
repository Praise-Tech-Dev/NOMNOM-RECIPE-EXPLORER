import { useQueries } from "@tanstack/react-query";
import { recipesOptions } from "./recipe-options";
import type { Recipe } from "../types/recipe.types";

const maxTagsToSearch = 3;
const relatedRecipesPerTag = 5;
const maxRelatedRecipes = 4;

export function useRelatedRecipes(recipe: Pick<Recipe, "id" | "tags">) {
  const tags = [
    ...new Set(recipe.tags.map((tag) => tag.trim()).filter(Boolean)),
  ].slice(0, maxTagsToSearch);

  const queries = useQueries({
    queries: tags.map((tag) => ({
      ...recipesOptions({
        page: 1,
        pageSize: relatedRecipesPerTag,
        tag,
      }),
      staleTime: 60_000,
    })),
  });

  const relatedById = new Map<number, Recipe>();
  for (const query of queries) {
    for (const candidate of query.data?.recipes ?? []) {
      if (candidate.id !== recipe.id) {
        relatedById.set(candidate.id, candidate);
      }
    }
  }

  const retry = () => {
    for (const query of queries) {
      void query.refetch();
    }
  };

  return {
    hasError: queries.some((query) => query.isError),
    hasTags: tags.length > 0,
    isPending: queries.some((query) => query.isPending),
    recipes: Array.from(relatedById.values()).slice(0, maxRelatedRecipes),
    retry,
  };
}
