import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, 
  Trash2, 
  Camera, 
  Sparkles, 
  Flame, 
  Egg, 
  Droplet, 
  Leaf, 
  ShoppingBag, 
  ArrowRight,
  BookOpen, 
  Save, 
  HelpCircle,
  Clock, 
  X, 
  Check, 
  AlertCircle,
  Maximize2
} from "lucide-react";
import { TransmutationResult, SavedRecipe, OptimizedRecipe } from "./types";
import ChemistryDashboard from "./components/ChemistryDashboard";
import RecipeCard from "./components/RecipeCard";

// Beautiful default starting presets
const PRESETS = [
  {
    name: "Mediterranean Assembly",
    ingredients: "Chicken breast, Greek yogurt, Extra virgin olive oil, Tahini, Red onion, Lemon, Fresh rosemary, Smoked paprika",
    diet: "",
    result: {
      inventoryAnalysis: {
        proteins: ["chicken breast", "greek yogurt"],
        fats: ["extra virgin olive oil", "tahini"],
        acids: ["white wine vinegar", "lemon juice"],
        aromatics: ["fresh rosemary", "smoked paprika", "red onion", "garlic"]
      },
      culinaryGaps: [
        "Current inventory lacks sufficient textural crunch & crispy grain filler. Suggest incorporating toasted seeds or sea salt grains to balance the creamy acidity."
      ],
      optimizedRecipes: [
        {
          recipeName: "Rosemary-Infused Smoked Chicken with Tahini-Yogurt",
          difficulty: "Medium",
          timeToCookMinutes: 25,
          leftoversUsed: ["chicken breast", "greek yogurt", "tahini", "lemon", "fresh rosemary", "smoked paprika"],
          missingIngredientsToBuy: ["Kosher Salt", "1 garlic clove"],
          instructions: [
            "Emulsify 4 tbsp tahini, 1 tbsp lemon juice, and 1/2 cup Greek yogurt till perfectly smooth.",
            "Rub chicken breast generously with smoked paprika, olive oil, and rosemary needles.",
            "Pan-sear on medium-high until golden and internal temperature hits 165°F (approx. 6 mins per side).",
            "Rest protein for 5 minutes, carve against grain, and serve on the luscious whipped tahini-yogurt base."
          ]
        },
        {
          recipeName: "Acid-Washed Golden Tahini Bowl",
          difficulty: "Easy",
          timeToCookMinutes: 12,
          leftoversUsed: ["tahini", "greek yogurt", "olive oil", "lemon", "red onion", "smoked paprika"],
          missingIngredientsToBuy: ["1 can of Chickpeas", "Cumin seeds"],
          instructions: [
            "Thin the savory tahini with lemon juice, white wine vinegar, and greek yogurt until fluid.",
            "Macerate thin slices of red onion in lemon juice for 10 minutes to reduce sulfur and add bite.",
            "Toss crispy spiced chickpeas into the bowl, drizzle with olive oil and a dash of smoked paprika."
          ]
        }
      ]
    }
  },
  {
    name: "Midnight Pantry Asian Stir-fry",
    ingredients: "Leftover jasmine rice, Tofu, Soy sauce, Sesame oil, Fresh ginger, Garlic, Green onion",
    diet: "Vegan",
    result: {
      inventoryAnalysis: {
        proteins: ["tofu"],
        fats: ["sesame oil"],
        acids: ["rice vinegar (assumed)"],
        aromatics: ["fresh ginger", "garlic", "green onion", "soy sauce"]
      },
      culinaryGaps: [
        "Lacks bright, vibrant citric acid or pickled profile. Adding a dash of lime juice or rice vinegar would elevate the dense savory amino elements."
      ],
      optimizedRecipes: [
        {
          recipeName: "Ginger-Glazed Umami Tofu & Rice Scramble",
          difficulty: "Easy",
          timeToCookMinutes: 15,
          leftoversUsed: ["leftover jasmine rice", "tofu", "soy sauce", "sesame oil", "fresh ginger", "garlic", "green onion"],
          missingIngredientsToBuy: ["1 lime", "White sugar"],
          instructions: [
            "Press extra firm tofu with paper towels to drain excess fluid, then cube into 1/2 inch blocks.",
            "In a hot wok, splash sesame oil and fry the tofu cubes until crispy edges emerge.",
            "Add grated fresh ginger, minced garlic, and sliced green onion, tossing for 2 minutes.",
            "Pour leftover rice, splash soy sauce, cook till rice grains pop. Finish with lime squeeze."
          ]
        }
      ]
    }
  },
  {
    name: "Warm Orchard Harvest",
    ingredients: "Sweet potato, Apples, Walnuts, Maple syrup, Cinnamon, Butter",
    diet: "Gluten-Free",
    result: {
      inventoryAnalysis: {
        proteins: ["walnuts"],
        fats: ["butter"],
        acids: ["apple malic acid"],
        aromatics: ["cinnamon", "maple syrup"]
      },
      culinaryGaps: [
        "Lacks a savory backbone. A pinch of gourmet flakey salt or rosemary will instantly elevate this dish from dessert territory to prime harvest fuel."
      ],
      optimizedRecipes: [
        {
          recipeName: "Butter-Glazed Sweet Potato & Crispy Apple Hash",
          difficulty: "Medium",
          timeToCookMinutes: 30,
          leftoversUsed: ["sweet potato", "apples", "walnuts", "maple syrup", "cinnamon", "butter"],
          missingIngredientsToBuy: ["Kosher Salt", "Fresh sage"],
          instructions: [
            "In a cast iron, melt butter and bake sweet potato cubes until tender inside and crusty outside.",
            "Toss in apple cubes and toasted chopped walnuts, scattering cinnamon and sea salt evenly.",
            "Drizzle high-grade maple syrup, sauteing until caramelized. Top with sage leaves."
          ]
        }
      ]
    }
  }
];

export default function App() {
  const [textIngredients, setTextIngredients] = useState<string>("");
  const [dietConstraints, setDietConstraints] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Image Scanning states
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  
  // API output results
  const [result, setResult] = useState<TransmutationResult | null>(PRESETS[0].result);
  
  // Storage for saved recipes
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([]);
  const [activeTab, setActiveTab] = useState<"alchemy" | "saved">("alchemy");

  // Load saved recipes on mount
  useEffect(() => {
    const saved = localStorage.getItem("recipe_alchemist_saved");
    if (saved) {
      try {
        setSavedRecipes(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading saved recipes", e);
      }
    }
  }, []);

  const saveToLocal = (newRecipes: SavedRecipe[]) => {
    setSavedRecipes(newRecipes);
    localStorage.setItem("recipe_alchemist_saved", JSON.stringify(newRecipes));
  };

  const handleToggleSave = (recipe: OptimizedRecipe) => {
    const exists = savedRecipes.find((r) => r.recipeName === recipe.recipeName);
    if (exists) {
      const filtered = savedRecipes.filter((r) => r.recipeName !== recipe.recipeName);
      saveToLocal(filtered);
    } else {
      const newSaved: SavedRecipe = {
        ...recipe,
        id: Math.random().toString(36).substring(2, 9),
        savedAt: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      };
      saveToLocal([...savedRecipes, newSaved]);
    }
  };

  // Preset quick-loader
  const loadPreset = (preset: typeof PRESETS[0]) => {
    setTextIngredients(preset.ingredients);
    setDietConstraints(preset.diet);
    setResult(preset.result);
    setImagePreview(null);
    setImageFile(null);
    setErrorMessage(null);
  };

  // Image upload handling
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        setImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const triggerSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!textIngredients.trim() && !imagePreview) {
      setErrorMessage("Please input leftover ingredients or upload/drag an image of your refrigerator.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    let base64Body: string | undefined = undefined;
    let mimeType: string | undefined = undefined;

    if (imagePreview) {
      const parts = imagePreview.split(",");
      if (parts.length > 1) {
        base64Body = parts[1];
        const match = parts[0].match(/data:(.*?);/);
        if (match) {
          mimeType = match[1];
        }
      }
    }

    try {
      const response = await fetch("/api/transmute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          textIngredients,
          imageBuffer: base64Body,
          mimeType: mimeType || "image/jpeg",
          dietConstraints: dietConstraints || undefined,
        }),
      });

      if (!response.ok) {
        const errPayload = await response.json();
        throw new Error(errPayload.error || "Transmutation failed of the ingredients.");
      }

      const parsedResult: TransmutationResult = await response.json();
      setResult(parsedResult);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Could not reach Recipe Alchemist's intelligence processor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="recipe_alchemist_root" className="w-[1024px] h-[768px] mx-auto bg-zinc-50 flex flex-col font-sans text-zinc-900 border border-zinc-200/80 shadow-2xl relative overflow-hidden">
      
      {/* HEADER SECTION - Clean Minimalism Aesthetic */}
      <header className="h-16 bg-white border-b border-zinc-200 flex items-center justify-between px-8 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-600 rounded-sm flex items-center justify-center text-white font-bold font-display text-sm">
            RA
          </div>
          <div>
            <span className="text-sm font-black tracking-widest uppercase font-display block leading-none">
              Recipe Alchemist
            </span>
            <span className="text-[9px] font-mono text-zinc-400 tracking-wider uppercase mt-0.5 block">
              Computational Taste Engine v4.2.0
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex gap-1 bg-zinc-100 p-0.5 rounded-sm">
            <button
              onClick={() => setActiveTab("alchemy")}
              className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-sm transition-all ${
                activeTab === "alchemy" 
                  ? "bg-white text-zinc-900 shadow-sm" 
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              Taste Alchemy
            </button>
            <button
              onClick={() => setActiveTab("saved")}
              className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-sm transition-all relative ${
                activeTab === "saved" 
                  ? "bg-white text-zinc-900 shadow-sm" 
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              Saved Formulae
              {savedRecipes.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-600 text-[10px] text-white flex items-center justify-center rounded-full font-bold">
                  {savedRecipes.length}
                </span>
              )}
            </button>
          </div>

          <div className="w-px h-6 bg-zinc-200"></div>

          <button
            onClick={() => {
              setTextIngredients("");
              setImageFile(null);
              setImagePreview(null);
              setResult(null);
              setErrorMessage(null);
            }}
            className="px-3.5 py-1.5 border border-zinc-200 hover:bg-zinc-50 text-[11px] font-bold uppercase tracking-wider rounded-sm text-zinc-600 transition-all"
          >
            Reset Engine
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* SIDEBAR: Active Ingredients / Inventory Analysis (Theme Preserving) */}
        <aside className="w-72 bg-white border-r border-zinc-200 flex flex-col justify-between overflow-y-auto">
          <div className="p-6">
            <h2 className="text-[10px] font-mono font-bold uppercase text-zinc-400 tracking-widest mb-4">
              Molecular Analysis
            </h2>

            {result ? (
              <div className="space-y-5">
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-800 mb-2.5 flex items-center gap-2">
                    <span className="w-2 h-2 bg-rose-400 rounded-full"></span> 
                    Proteins
                  </h3>
                  <div className="flex flex-wrap gap-1.5 min-h-[30px]">
                    {result.inventoryAnalysis?.proteins?.map((p, idx) => (
                      <span key={idx} className="bg-zinc-100 text-zinc-700 text-xs px-2 py-0.5 rounded-sm capitalize border border-zinc-200/50">
                        {p}
                      </span>
                    )) || <span className="text-xs text-zinc-400 italic">None cataloged</span>}
                  </div>
                </section>

                <section>
                  <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-800 mb-2.5 flex items-center gap-2">
                    <span className="w-2 h-2 bg-amber-400 rounded-full"></span> 
                    Fats & Oils
                  </h3>
                  <div className="flex flex-wrap gap-1.5 min-h-[30px]">
                    {result.inventoryAnalysis?.fats?.map((f, idx) => (
                      <span key={idx} className="bg-zinc-100 text-zinc-700 text-xs px-2 py-0.5 rounded-sm capitalize border border-zinc-200/50">
                        {f}
                      </span>
                    )) || <span className="text-xs text-zinc-400 italic">None cataloged</span>}
                  </div>
                </section>

                <section>
                  <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-800 mb-2.5 flex items-center gap-2">
                    <span className="w-2 h-2 bg-sky-400 rounded-full"></span> 
                    Acids
                  </h3>
                  <div className="flex flex-wrap gap-1.5 min-h-[30px]">
                    {result.inventoryAnalysis?.acids?.map((a, idx) => (
                      <span key={idx} className="bg-zinc-100 text-zinc-700 text-xs px-2 py-0.5 rounded-sm capitalize border border-zinc-200/50">
                        {a}
                      </span>
                    )) || <span className="text-xs text-zinc-400 italic">None cataloged</span>}
                  </div>
                </section>

                <section>
                  <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-800 mb-2.5 flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full"></span> 
                    Aromatics
                  </h3>
                  <div className="flex flex-wrap gap-1.5 min-h-[30px]">
                    {result.inventoryAnalysis?.aromatics?.map((ar, idx) => (
                      <span key={idx} className="bg-zinc-100 text-zinc-700 text-xs px-2 py-0.5 rounded-sm capitalize border border-zinc-200/50">
                        {ar}
                      </span>
                    )) || <span className="text-xs text-zinc-400 italic">None cataloged</span>}
                  </div>
                </section>
              </div>
            ) : (
              <div className="bg-zinc-50 border border-dashed border-zinc-200 rounded-sm p-4 text-center">
                <span className="text-xs text-zinc-400 italic">Awaiting transmuted inventory to chart molecular map...</span>
              </div>
            )}
          </div>

          {/* Side Info Box */}
          <div className="p-6 border-t border-zinc-100 bg-zinc-50/50">
            <div className="p-4 bg-zinc-50 border border-zinc-200/80 rounded-sm">
              <p className="text-[9px] font-mono font-bold uppercase text-zinc-400 mb-1">
                RESOURCE HARMONY RATIO
              </p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-emerald-600 font-display">
                  {result ? "94%" : "0%"}
                </span>
                <span className="text-[10px] text-zinc-500 font-medium">Efficiency</span>
              </div>
              <p className="text-[10px] text-zinc-500 leading-tight mt-1.5">
                {result 
                  ? "Highly optimized matrix reduces toxic wastage and elevates flavor balance."
                  : "Submit ingredients above to assess resource utility and chemical gaps."}
              </p>
            </div>
          </div>
        </aside>

        {/* WORKSPACE AREA */}
        <main className="flex-1 flex flex-col overflow-y-auto bg-zinc-50 p-6">
          <AnimatePresence mode="wait">
            
            {activeTab === "alchemy" ? (
              <motion.div 
                key="alchemy-tab"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {/* 1. SEED INPUT SECTION */}
                <div className="bg-white border border-zinc-200 rounded-sm p-6 shadow-xs">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">
                      INGREDIENTS INPUT INTERFACE
                    </h2>
                    <div className="flex gap-2">
                      <span className="text-[10px] bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded font-bold uppercase">
                        AI Gemini-3.5 Active
                      </span>
                    </div>
                  </div>

                  {/* Preset Quick select */}
                  <div className="mb-4">
                    <p className="text-[10px] text-zinc-500 font-semibold mb-2">Simulate Chef Leftovers Preset:</p>
                    <div className="flex flex-wrap gap-2">
                      {PRESETS.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => loadPreset(preset)}
                          className="bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold px-2.5 py-1 rounded-sm border border-zinc-200/60 transition-all capitalize"
                        >
                          🧪 {preset.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <form onSubmit={triggerSearch} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Left side: Text Input Box */}
                      <div className="space-y-2">
                        <label className="text-[11.5px] font-bold text-zinc-700 uppercase block tracking-wider">
                          Unstructured Leftovers List
                        </label>
                        <textarea
                          placeholder="e.g. half onion, Greek yogurt, chicken breast, rosemary, expired lemon..."
                          value={textIngredients}
                          onChange={(e) => setTextIngredients(e.target.value)}
                          className="w-full h-32 bg-zinc-50 text-xs border border-zinc-200 rounded-sm p-3 focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:bg-white resize-none"
                        />
                      </div>

                      {/* Right side: Refrigerator / Photo Scanning box */}
                      <div className="space-y-2">
                        <label className="text-[11.5px] font-bold text-zinc-700 uppercase block tracking-wider">
                          Scan Refrigerator / Pantry Asset
                        </label>
                        <div
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className={`h-32 border-2 border-dashed rounded-sm flex flex-col items-center justify-center cursor-pointer transition-all ${
                            isDragging 
                              ? "border-emerald-600 bg-emerald-50/20" 
                              : "border-zinc-200 hover:border-zinc-300 bg-zinc-50"
                          }`}
                        >
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleImageChange}
                            accept="image/*"
                            className="hidden"
                          />
                          
                          {imagePreview ? (
                            <div className="relative w-full h-full p-2 flex items-center justify-center">
                              <img 
                                src={imagePreview} 
                                alt="Leftover asset preview" 
                                className="max-h-full max-w-full rounded-sm object-contain"
                              />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeImage();
                                }}
                                className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 shadow hover:bg-red-700 transition-colors"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="text-center p-3">
                              <div className="mx-auto w-8 h-8 rounded-full bg-zinc-200 flex items-center justify-center mb-1.5">
                                <Camera className="w-4 h-4 text-zinc-500" />
                              </div>
                              <p className="text-[11px] font-semibold text-zinc-600">
                                Drag & drop image here or click
                              </p>
                              <p className="text-[9px] text-zinc-400 uppercase tracking-tight mt-0.5">
                                JPG, PNG up to 10MB
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Diet constraints */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <div className="space-y-1">
                        <label className="text-[11.5px] font-bold text-zinc-700 uppercase block tracking-wider">
                          Dietary Constraints / Allergens
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {["Vegan", "Keto", "Gluten-Free", "Halal", "Nut-Free"].map((diet) => {
                            const isSelected = dietConstraints.toLowerCase().includes(diet.toLowerCase());
                            return (
                              <button
                                type="button"
                                key={diet}
                                onClick={() => {
                                  if (isSelected) {
                                    setDietConstraints("");
                                  } else {
                                    setDietConstraints(diet);
                                  }
                                }}
                                className={`px-2.5 py-1 text-[10.5px] font-semibold rounded-sm transition-all border ${
                                  isSelected 
                                    ? "bg-emerald-600 text-white border-emerald-700" 
                                    : "bg-zinc-50 hover:bg-zinc-100 text-zinc-600 border-zinc-200"
                                }`}
                              >
                                {diet}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex justify-end pt-3">
                        <button
                          type="submit"
                          disabled={loading}
                          className={`w-full md:w-auto px-6 py-2.5 bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider rounded-sm hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-sm ${
                            loading ? "opacity-70 cursor-not-allowed" : ""
                          }`}
                        >
                          {loading ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-3 h-4.5 w-4.5 text-white" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                              </svg>
                              TRANSMUTING COMPOUNDS...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4" />
                              OPTIMIZE SYSTEM INVENTORIES
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </form>

                  {errorMessage && (
                    <div className="mt-4 p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-sm text-xs flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold uppercase tracking-wide">Transmutation Warning</p>
                        <p className="mt-0.5 font-medium">{errorMessage}</p>
                        <p className="text-[10px] text-red-600 font-mono mt-1">
                          Tip: Double-check that you entered ingredients or uploaded a valid refrigerator image. If using a custom Gemini API key, ensure it is added via AI Studio settings.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. CULINARY GAP ANALYSIS ELEMENT */}
                {result && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <h2 className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">
                      CULINARY GAP ANALYSIS
                    </h2>
                    <div className="bg-emerald-50 border-l-4 border-emerald-600 p-4 rounded-sm shadow-xs">
                      <p className="text-xs text-emerald-900 font-medium italic leading-relaxed">
                        &ldquo;{result.culinaryGaps && result.culinaryGaps[0] ? result.culinaryGaps[0] : "Synthesizing flavor profile dynamics shows safe seasoning indices. Flavor balancing is optimized."}&rdquo;
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* 3. OPTIMIZED SOLUTIONS (RECIPES LIST) */}
                {result && (
                  <div className="space-y-4">
                    <h2 className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">
                      OPTIMIZED RECIPE FORMULAE
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {result.optimizedRecipes?.map((recipe, index) => {
                        const isSaved = savedRecipes.some((r) => r.recipeName === recipe.recipeName);
                        return (
                          <RecipeCard
                            key={index}
                            recipe={recipe}
                            isSaved={isSaved}
                            onToggleSave={() => handleToggleSave(recipe)}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              /* SAVED FORMULAE TAB */
              <motion.div 
                key="saved-tab"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4 p-1"
              >
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">
                    SAVED MOLECULAR MASTERY FORMULAE
                  </h2>
                  <span className="text-xs text-zinc-500 font-bold uppercase font-mono">
                    {savedRecipes.length} Saved Records
                  </span>
                </div>

                {savedRecipes.length === 0 ? (
                  <div className="bg-white border border-zinc-200 rounded-sm p-12 text-center max-w-md mx-auto">
                    <BookOpen className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
                    <h3 className="font-display font-bold text-zinc-800 uppercase tracking-widest text-xs mb-1">
                      No Saved Alchemy Formulae
                    </h3>
                    <p className="text-stone-500 text-xs">
                      When analyzing leftover ingredients, press the heart icon on any recipe proposal to save it here for offline culinary access.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {savedRecipes.map((recipe) => (
                      <div key={recipe.id} className="relative group">
                        <RecipeCard
                          recipe={recipe}
                          isSaved={true}
                          onToggleSave={() => handleToggleSave(recipe)}
                        />
                        <div className="absolute top-2 left-2 bg-stone-900 text-white text-[9px] font-semibold px-2 py-0.5 rounded-sm uppercase tracking-wide">
                          Saved: {recipe.savedAt}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* FOOTER BAR (Aesthetic Theme Element) */}
      <footer className="h-10 bg-zinc-900 border-t border-zinc-800 text-zinc-500 flex items-center justify-between px-8 text-[10px] font-mono uppercase tracking-widest z-10 select-none">
        <div className="flex gap-8">
          <span className="flex items-center gap-1.5 text-emerald-500 font-bold">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
            FLAVOR BALANCE: STABLE
          </span>
          <span>RESOURCE DEPLETION: {result ? "94%" : "0%"}</span>
          <span>NUTRIENT DENSITY: OPTIMIZED</span>
        </div>
        <div>SYSTEM READY // AWAITING INPUTS</div>
      </footer>
    </div>
  );
}
