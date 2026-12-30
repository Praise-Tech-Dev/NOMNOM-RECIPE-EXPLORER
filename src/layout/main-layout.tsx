import { Outlet } from "react-router-dom";

import Header from "../shared/components/header";
import Footer from "../shared/components/footer";
import SavedRecipeDrawer from "../features/recipes/components/saved-recipe-drawer";

export default function MainLayout() {
  return (
    <div className="w-full">
      <Header />

      <main className="mx-auto max-w-7xl pt-16">
        <Outlet />
      </main>

      <Footer />
      <SavedRecipeDrawer />
    </div>
  );
}
