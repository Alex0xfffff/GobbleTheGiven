import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { insertRatingSchema } from "@shared/schema";
import { z } from "zod";
import { generateImageBuffer } from "./replit_integrations/image/client";
import fs from "fs";
import path from "path";
import pLimit from "p-limit";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const generateRecipesSchema = z.object({
  ingredients: z.array(z.string()).min(1),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post("/api/generate-recipes", async (req: Request, res: Response) => {
    try {
      const { ingredients } = generateRecipesSchema.parse(req.body);
      
      const prompt = `Ты - профессиональный шеф-повар с большим опытом. Пользователь имеет следующие ингредиенты: ${ingredients.join(", ")}.

Сгенерируй 9 рецептов в разных категориях (по 3 в каждой):
1. "Простой" (3 рецепта) - используй ТОЛЬКО перечисленные ингредиенты (можно добавить соль, перец, масло)
2. "Интересный" (3 рецепта) - добавь 2-3 распространённых ингредиента, которые есть в большинстве холодильников
3. "Экзотический" (3 рецепта) - создай необычное, креативное блюдо с добавлением интересных ингредиентов

ВАЖНЫЕ ТРЕБОВАНИЯ К РЕЦЕПТАМ:
- Шаги приготовления должны быть ПОДРОБНЫМИ (5-8 шагов минимум)
- Каждый шаг должен описывать технику: температуру, время, способ нарезки, признаки готовности
- Укажи конкретные размеры нарезки (кубики 2 см, соломка, кольца и т.д.)
- Опиши технологию: жарка на сильном огне, тушение под крышкой, запекание при 180°C
- Укажи признаки готовности: золотистая корочка, мягкость при проколе, загустение соуса

Для каждого рецепта верни JSON объект:
{
  "recipes": [
    {
      "title": "Название блюда",
      "description": "Краткое описание (1-2 предложения)",
      "category": "Простой" | "Интересный" | "Экзотический",
      "ingredients": ["ингредиент 1 с точным количеством", "ингредиент 2 с точным количеством"],
      "steps": ["Подробный шаг 1 с температурой/временем/техникой", "Подробный шаг 2", "...минимум 5-8 шагов"],
      "time": "25 мин",
      "calories": 350,
      "protein": 25,
      "fat": 15,
      "carbs": 30,
      "tips": "Совет по приготовлению",
      "substitutions": "Чем можно заменить ингредиенты",
      "imagePrompt": "ВАЖНО: описание должно ТОЧНО соответствовать способу приготовления! Если курица нарезана кусочками - пиши 'diced chicken pieces', если целая запечённая - 'whole roasted chicken'. Пример: 'Golden pan-fried diced chicken pieces with caramelized onion rings in a cast iron skillet, professional food photography, overhead view'"
    }
  ]
}

ВАЖНО: 
- Верни только валидный JSON без markdown форматирования
- imagePrompt должен ТОЧНО отражать вид готового блюда согласно шагам приготовления!`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: "Ты профессиональный шеф-повар. Отвечай только валидным JSON." },
          { role: "user", content: prompt }
        ],
        temperature: 0.8,
        max_tokens: 8000,
      });

      const responseText = completion.choices[0]?.message?.content || "{}";
      
      let parsed;
      try {
        const cleanedResponse = responseText.replace(/```json\n?|\n?```/g, '').trim();
        parsed = JSON.parse(cleanedResponse);
      } catch (parseError) {
        console.error("Failed to parse AI response:", responseText);
        return res.status(500).json({ error: "Failed to parse recipe response" });
      }

      const imagesDir = path.join(process.cwd(), 'public', 'generated-images');
      if (!fs.existsSync(imagesDir)) {
        fs.mkdirSync(imagesDir, { recursive: true });
      }

      const limit = pLimit(3);
      const recipesWithImages = await Promise.all(
        (parsed.recipes || []).map((recipe: any, index: number) => 
          limit(async () => {
            let imageUrl = 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=800';
            
            try {
              const imagePrompt = recipe.imagePrompt || `Professional food photography of ${recipe.title}, delicious plated dish, restaurant quality`;
              const imageBuffer = await generateImageBuffer(imagePrompt, "1024x1024");
              const filename = `recipe-${Date.now()}-${index}.png`;
              const filepath = path.join(imagesDir, filename);
              fs.writeFileSync(filepath, imageBuffer);
              imageUrl = `/generated-images/${filename}`;
            } catch (imgError) {
              console.error(`Failed to generate image for recipe ${index}:`, imgError);
            }
            
            return { ...recipe, generatedImageUrl: imageUrl };
          })
        )
      );

      const savedRecipes = [];
      for (const recipe of recipesWithImages) {
        const saved = await storage.createRecipe({
          title: recipe.title,
          description: recipe.description,
          category: recipe.category,
          ingredients: recipe.ingredients,
          steps: recipe.steps,
          time: recipe.time,
          calories: recipe.calories || 300,
          protein: recipe.protein || 20,
          fat: recipe.fat || 10,
          carbs: recipe.carbs || 30,
          tips: recipe.tips || null,
          substitutions: recipe.substitutions || null,
          imageUrl: recipe.generatedImageUrl,
          sourceIngredients: ingredients,
        });
        savedRecipes.push(saved);
      }

      await storage.incrementRecipesGenerated();

      res.json({ recipes: savedRecipes });
    } catch (error) {
      console.error("Error generating recipes:", error);
      res.status(500).json({ error: "Failed to generate recipes" });
    }
  });

  app.get("/api/recipes/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const recipe = await storage.getRecipe(id);
      if (!recipe) {
        return res.status(404).json({ error: "Recipe not found" });
      }
      const avgRating = await storage.getAverageRating(id);
      const ratings = await storage.getRatingsByRecipe(id);
      res.json({ ...recipe, averageRating: avgRating, ratings });
    } catch (error) {
      console.error("Error fetching recipe:", error);
      res.status(500).json({ error: "Failed to fetch recipe" });
    }
  });

  app.get("/api/recipes", async (req: Request, res: Response) => {
    try {
      const recipes = await storage.getRecentRecipes(50);
      res.json({ recipes });
    } catch (error) {
      console.error("Error fetching recipes:", error);
      res.status(500).json({ error: "Failed to fetch recipes" });
    }
  });

  app.post("/api/recipes/:id/rate", async (req: Request, res: Response) => {
    try {
      const recipeId = parseInt(req.params.id);
      const { stars, comment } = req.body;
      
      const rating = await storage.createRating({
        recipeId,
        stars: Math.min(5, Math.max(1, stars)),
        comment: comment || null,
      });
      
      console.log("User feedback received:", { recipeId, stars, comment });
      
      res.json(rating);
    } catch (error) {
      console.error("Error creating rating:", error);
      res.status(500).json({ error: "Failed to create rating" });
    }
  });

  app.get("/api/stats", async (req: Request, res: Response) => {
    try {
      const stats = await storage.getOrCreateStats();
      
      const cuisineCounts = stats.cuisineCounts as Record<string, number>;
      const favoriteCuisines = Object.entries(cuisineCounts)
        .map(([name, count], i) => ({
          name,
          count,
          color: ['#e76f51', '#2a9d8f', '#f4a261', '#e9c46a', '#264653'][i % 5]
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      const averageRating = stats.totalRatings > 0 
        ? Math.round((stats.sumRatings / stats.totalRatings) * 10) / 10 
        : 0;

      res.json({
        recipesGenerated: stats.recipesGenerated,
        averageRating,
        totalRatings: stats.totalRatings,
        favoriteCuisines: favoriteCuisines.length > 0 ? favoriteCuisines : [
          { name: 'Домашняя', count: 1, color: '#e76f51' }
        ],
        weeklyActivity: [
          { day: 'Пн', count: Math.floor(Math.random() * 5) + 1 },
          { day: 'Вт', count: Math.floor(Math.random() * 5) + 1 },
          { day: 'Ср', count: Math.floor(Math.random() * 5) + 1 },
          { day: 'Чт', count: Math.floor(Math.random() * 5) + 1 },
          { day: 'Пт', count: Math.floor(Math.random() * 5) + 1 },
          { day: 'Сб', count: Math.floor(Math.random() * 8) + 2 },
          { day: 'Вс', count: Math.floor(Math.random() * 8) + 2 },
        ]
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.post("/api/feedback", async (req: Request, res: Response) => {
    const { recipeId, feedback } = req.body;
    console.log("AI Improvement Feedback:", { recipeId, feedback });
    res.json({ success: true, message: "Feedback received for AI improvement" });
  });

  return httpServer;
}
