import { ErrorState } from "../../../shared/components/error-state";
import { LoadingIndicator } from "../../../shared/components/loading-indicator";
import { useRecipe } from "../queries/use-recipe";
import { closeSavedRecipeDrawer } from "../store/recipe-ui-store";
import { RecipeEditorialCard } from "./recipe-editorial-card";

type SavedRecipeItemProps = {
    recipeId: number;
}

export default function SavedRecipeItem({ recipeId }: SavedRecipeItemProps) {
  const { data, isPending, isError } = useRecipe(recipeId, true);

  if (isPending) return <LoadingIndicator />;
  if (isError || !data) {
    return <ErrorState message="Unable to load saved recipe items." />;
  }

  return (
    <div className="mb-4">
      <RecipeEditorialCard
        recipe={data}
        variant="compact"
        onRecipeClick={closeSavedRecipeDrawer}
      />
    </div>
  );
}
