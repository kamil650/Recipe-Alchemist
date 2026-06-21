import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY environment variable is not configured. Please add it via AI Studio Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// Culinary Database and Food Chemistry Prompt + Schema Setup
app.post("/api/transmute", async (req, res) => {
  try {
    const { textIngredients, mimeType, imageBuffer, dietConstraints } = req.body;

    const ai = getGeminiClient();

    const parts: any[] = [];

    // Include the base64 image if uploaded
    if (imageBuffer && mimeType) {
      parts.push({
        inlineData: {
          mimeType: mimeType,
          data: imageBuffer,
        },
      });
    }

    // Comprehensive design instruction
    const constraintText = dietConstraints ? `[DIET/ALLERGIES CONSTRAINTS]: ${dietConstraints}` : "No specific diet constraints.";
    
    parts.push({
      text: `You are the Recipe Alchemist, a hyper-precise culinary database engine and food chemistry optimizer.
Analyze this list of ingredients or image of ingredients, categorize them into culinary chemistry profiles (proteins, fats/oils, acids, aromatics/spices), identify what critical balance element refers to "culinaryGaps" (such as acid to balance fats, umami for depth, texturizing elements), and suggest perfectly optimized recipes.

Ingredients entered: ${textIngredients || "Not specified (use image if provided)"}
${constraintText}

Strictly follow these rules:
1. Zero Waste Mindset: Prioritize recipes that use up the highest percentage of current inventory.
2. Ingredient Realism: Suggest simple recipes where the user only needs to buy a absolute minimum of cheap, basic pantry staples to pull it off.
3. Strict Schema compliance.`
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: parts,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            inventoryAnalysis: {
              type: Type.OBJECT,
              properties: {
                proteins: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Culinary proteins found in inventory (e.g., chicken, tofu, lentils, beans, eggs)."
                },
                fats: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Culinary fats/oils found in inventory (e.g., olive oil, butter, avocado, lard)."
                },
                acids: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Culinary acids found in inventory (e.g., lemon, lime, vinegar, tomatoes, yogurt)."
                },
                aromatics: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Culinary aromatics, alliums, herbs, or spices found in inventory (e.g., garlic, basil, cumin, ginger)."
                }
              },
              required: ["proteins", "fats", "acids", "aromatics"]
            },
            culinaryGaps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Flavor profiles or structural components missing from the inventory to achieve food harmony (e.g., 'Missing an acidic agent to break down heavy fats', 'Lacks fresh herbs for brightness')."
            },
            optimizedRecipes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  recipeName: {
                    type: Type.STRING,
                    description: "A highly creative, precise, chemically exciting name for the dish."
                  },
                  difficulty: {
                    type: Type.STRING,
                    description: "Difficulty: Easy, Medium, or Hard."
                  },
                  timeToCookMinutes: {
                    type: Type.INTEGER,
                    description: "Estimated cooking or prep elapsed time in minutes."
                  },
                  leftoversUsed: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Specific ingredients from their current inventory used in this recipe."
                  },
                  missingIngredientsToBuy: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Very minimal, hyper-cheap supplemental items they need to buy (e.g. 'salt', '1 lemon' or 'None')."
                  },
                  instructions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Step-by-step chemical progression steps for making this recipe perfect."
                  }
                },
                required: ["recipeName", "difficulty", "timeToCookMinutes", "leftoversUsed", "missingIngredientsToBuy", "instructions"]
              }
            }
          },
          required: ["inventoryAnalysis", "culinaryGaps", "optimizedRecipes"]
        }
      }
    });

    if (!response.text) {
      throw new Error("Empty response received from the recipe optimizer.");
    }

    const payload = JSON.parse(response.text.trim());
    return res.json(payload);
  } catch (error: any) {
    console.error("Transmutation API error:", error);
    return res.status(500).json({
      error: error.message || "An unexpected error occurred in Recipe Alchemist database calculations.",
    });
  }
});

// Serve frontend assets
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Recipe Alchemist engine active on http://0.0.0.0:${PORT}`);
  });
}

setupVite();
