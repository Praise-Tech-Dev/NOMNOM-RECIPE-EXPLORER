import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RecipeImage } from "./recipe-image";

describe("RecipeImage", () => {
  it("bypasses a stale cached response for the Chicken Biryani image", () => {
    render(
      <RecipeImage
        src="https://cdn.dummyjson.com/recipe-images/11.webp"
        alt="Chicken Biryani"
        className="h-full w-full"
      />,
    );

    expect(
      screen.getByRole("img", { name: "Chicken Biryani" }),
    ).toHaveAttribute(
      "src",
      "https://cdn.dummyjson.com/recipe-images/11.webp?v=2",
    );
  });
});
