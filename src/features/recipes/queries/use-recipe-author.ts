import { useQuery } from "@tanstack/react-query";
import { recipeAuthorOptions } from "./recipe-options";

export function useRecipeAuthor(userId: number, enabled = true) {
  return useQuery({
    ...recipeAuthorOptions(userId),
    enabled,
  });
}
