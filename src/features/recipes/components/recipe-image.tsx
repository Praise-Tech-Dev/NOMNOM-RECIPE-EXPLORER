import { useState } from "react";
import fallbackRecipeImage from "../../../assets/fallback-recipe-image.webp";

type RecipeImageProps = {
  alt: string;
  className: string;
  loading?: "eager" | "lazy";
  src: string;
};

// The CDN can serve a stale corrupted response for this image from browser cache.
const cachedRecipeImage =
  "https://cdn.dummyjson.com/recipe-images/11.webp";

export function RecipeImage({
  alt,
  className,
  loading = "lazy",
  src,
}: RecipeImageProps) {
  const [hasLoadError, setHasLoadError] = useState(false);
  const imageSrc =
    src === cachedRecipeImage ? `${src}?v=2` : src;

  return (
    <img
      src={hasLoadError ? fallbackRecipeImage : imageSrc}
      alt={alt}
      loading={loading}
      onError={() => setHasLoadError(true)}
      className={className}
    />
  );
}
