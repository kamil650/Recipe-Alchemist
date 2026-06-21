import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Clock, ChefHat, Heart, CheckCircle2, ShoppingBag, ListTodo } from "lucide-react";
import { OptimizedRecipe } from "../types";

export interface RecipeCardProps {
  recipe: OptimizedRecipe;
  isSaved: boolean;
  onToggleSave: () => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, isSaved, onToggleSave }) => {
  const [servings, setServings] = useState<number>(2);
  const [completedSteps, setCompletedSteps] = useState<boolean[]>(
    new Array(recipe.instructions.length).fill(false)
  );

  const toggleStep = (idx: number) => {
    const updated = [...completedSteps];
    updated[idx] = !updated[idx];
    setCompletedSteps(updated);
  };

  const difficultyColors = (diff: string) => {
    const d = diff.toLowerCase();
    if (d.includes("easy")) return "bg-green-100 text-green-700 border-green-200";
    if (d.includes("hard")) return "bg-rose-100 text-rose-700 border-rose-200";
    return "bg-amber-100 text-amber-700 border-amber-200";
  };

  const progressPercent = Math.round(
    (completedSteps.filter(Boolean).length / recipe.instructions.length) * 100
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="bg-white border border-stone-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
    >
      {/* Recipe Header */}
      <div className="p-5 border-b border-stone-100 bg-stone-50/50">
        <div className="flex justify-between items-start gap-4">
          <div>
            <div className="flex flex-wrap gap-2 items-center mb-1.5">
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${difficultyColors(recipe.difficulty)}`}>
                {recipe.difficulty}
              </span>
              <span className="flex items-center gap-1 text-xs text-stone-500 font-medium">
                <Clock className="w-3.5 h-3.5" />
                {recipe.timeToCookMinutes} mins
              </span>
            </div>
            <h3 className="font-display font-semibold text-lg text-stone-800 tracking-tight leading-tight">
              {recipe.recipeName}
            </h3>
          </div>

          <button
            onClick={onToggleSave}
            title={isSaved ? "Remove from Saved Recipes" : "Save to Saved Recipes"}
            className="p-2 rounded-xl transition-all border duration-200 hover:bg-rose-50 hover:text-rose-600 border-stone-200/85 hover:border-rose-100"
          >
            <Heart 
              className={`w-4 h-4 transition-transform duration-300 ${
                isSaved ? "fill-rose-500 text-rose-500 scale-110 animate-bounce" : "text-stone-500"
              }`} 
            />
          </button>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Servant Yield Multiplier */}
        <div className="flex items-center justify-between bg-stone-100/60 py-2 px-3 rounded-lg text-xs">
          <span className="font-medium text-stone-600 flex items-center gap-1.5">
            <ChefHat className="w-4 h-4 text-stone-500" />
            Culinary Scale Adjuster
          </span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 4, 6].map((num) => (
              <button
                key={num}
                onClick={() => setServings(num)}
                className={`px-2 py-0.5 rounded-md font-mono transition-all font-semibold ${
                  servings === num 
                    ? "bg-stone-800 text-white shadow-sm" 
                    : "bg-white text-stone-600 hover:bg-stone-200 border border-stone-200/60"
                }`}
              >
                {num}P
              </button>
            ))}
          </div>
        </div>

        {/* Ingredients Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Leftovers Used (Green) */}
          <div className="bg-emerald-50/40 border border-emerald-100/60 p-3 rounded-xl">
            <div className="flex items-center gap-1.5 font-medium text-emerald-800 mb-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Leftovers Transmuted</span>
            </div>
            <ul className="space-y-1.5">
              {recipe.leftoversUsed.map((ing, i) => (
                <li key={i} className="text-stone-600 flex items-center gap-1.5 capitalize font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  {ing}
                </li>
              ))}
            </ul>
          </div>

          {/* Smart Shopping List (Amber) */}
          <div className="bg-amber-50/30 border border-amber-100/60 p-3 rounded-xl">
            <div className="flex items-center gap-1.5 font-medium text-amber-800 mb-2">
              <ShoppingBag className="w-4 h-4" />
              <span>Smart Shopping Additions</span>
            </div>
            {recipe.missingIngredientsToBuy.length === 0 || (recipe.missingIngredientsToBuy.length === 1 && recipe.missingIngredientsToBuy[0].toLowerCase() === "none") ? (
              <span className="text-stone-600 italic">No additional purchases required! Pure zero-waste masterpiece.</span>
            ) : (
              <ul className="space-y-1.5">
                {recipe.missingIngredientsToBuy.map((ing, i) => (
                  <li key={i} className="text-stone-600 flex items-center gap-1.5 capitalize font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    {ing}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Steps / Checklist */}
        <div className="border-t border-stone-100 pt-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-display font-semibold text-stone-700 text-sm flex items-center gap-1.5">
              <ListTodo className="w-4 h-4 text-stone-500" />
              Meticulous Cooking Protocol
            </h4>
            <span className="text-xs font-mono font-bold bg-stone-100 text-stone-700 px-2 py-0.5 rounded-md">
              {progressPercent}% Done
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-stone-100 h-1.5 rounded-full mb-4 overflow-hidden">
            <div 
              className="bg-stone-800 h-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          <div className="space-y-3">
            {recipe.instructions.map((step, idx) => (
              <div 
                key={idx}
                onClick={() => toggleStep(idx)}
                style={{ contentVisibility: "auto" }}
                className={`flex gap-3 items-start p-3 rounded-xl cursor-pointer transition-all border select-none ${
                  completedSteps[idx] 
                    ? "bg-stone-50 border-stone-200/50 text-stone-400 line-through" 
                    : "bg-stone-50/30 border-stone-100 hover:border-stone-200 text-stone-700"
                }`}
              >
                <div className="mt-0.5 flex-shrink-0">
                  <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                    completedSteps[idx] 
                      ? "bg-stone-800 text-white border-stone-850" 
                      : "border-stone-300 bg-white"
                  }`}>
                    {completedSteps[idx] && (
                      <svg className="w-2.5 h-2.5 stroke-white stroke-[3] fill-none" viewBox="0 0 24 24">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                </div>

                <div className="text-xs leading-normal">
                  <span className="font-mono font-bold text-[10px] text-stone-400 block mb-0.5 uppercase tracking-wide">
                    Step {idx + 1}
                  </span>
                  {step}
                </div>
              </div>
            ))}
          </div>

          {progressPercent === 100 && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-center text-xs text-emerald-800 flex items-center justify-center gap-2"
            >
              🎉 Transmutation Completed! Enjoy your masterfully optimized dish!
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default RecipeCard;
