import { useQuery } from "@tanstack/react-query";
import { recipesOptions } from "./recipe-options";
import type { RecipeListParams } from "../types/recipe-list-params";

type UseRecipesOptions = {
  staleTime?: number;
};

export function useRecipes(
  params: RecipeListParams,
  enabled = true,
  options: UseRecipesOptions = {},
) {
  return useQuery({
    ...recipesOptions(params),
    enabled,
    staleTime: options.staleTime,
  });
}
