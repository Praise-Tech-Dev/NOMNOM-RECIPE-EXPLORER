export function difficultyClassName(difficulty: string) {
  switch (difficulty.toLowerCase()) {
    case "easy":
      return "bg-emerald-600 text-white";
    case "medium":
      return "bg-amber-500 text-amber-950 ring-1 ring-amber-700/50";
    case "hard":
      return "bg-rose-600 text-white";
    default:
      return "bg-slate-700 text-white";
  }
}
