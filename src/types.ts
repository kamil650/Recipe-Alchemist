export interface InventoryAnalysis {
  proteins: string[];
  fats: string[];
  acids: string[];
  aromatics: string[];
}

export interface OptimizedRecipe {
  recipeName: string;
  difficulty: "Easy" | "Medium" | "Hard" | string;
  timeToCookMinutes: number;
  leftoversUsed: string[];
  missingIngredientsToBuy: string[];
  instructions: string[];
}

export interface TransmutationResult {
  inventoryAnalysis: InventoryAnalysis;
  culinaryGaps: string[];
  optimizedRecipes: OptimizedRecipe[];
}

export interface SavedRecipe extends OptimizedRecipe {
  id: string;
  savedAt: string;
  notes?: string;
}
