import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { insertRatingSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";
import { generateImageBuffer } from "./replit_integrations/image/client";
import fs from "fs";
import path from "path";
import pLimit from "p-limit";
import session from "express-session";
import MemoryStore from "memorystore";
import bcrypt from "bcryptjs";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const generateRecipesSchema = z.object({
  ingredients: z.array(z.string()).min(1),
  generateImages: z.boolean().optional().default(true),
});

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret && process.env.NODE_ENV === 'production') {
    throw new Error("SESSION_SECRET environment variable is required in production");
  }
  if (!sessionSecret) {
    console.warn("WARNING: SESSION_SECRET not set. Using development fallback secret.");
  }
  
  const MemoryStoreSession = MemoryStore(session);
  app.use(session({
    secret: sessionSecret || 'zhrichedali-dev-secret-do-not-use-in-production',
    resave: false,
    saveUninitialized: false,
    store: new MemoryStoreSession({
      checkPeriod: 86400000
    }),
    cookie: {
      secure: false,
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000
    }
  }));

  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const { username, password } = insertUserSchema.parse(req.body);
      
      const existing = await storage.getUserByUsername(username);
      if (existing) {
        return res.status(400).json({ error: "Пользователь с таким именем уже существует. Выберите другое имя." });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({ username, password: hashedPassword });
      await storage.getOrCreateStats(user.id);
      
      req.session.userId = user.id;
      res.json({ user: { id: user.id, username: user.username } });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ error: "Ошибка регистрации" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = insertUserSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Неверное имя пользователя или пароль" });
      }
      
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Неверное имя пользователя или пароль" });
      }
      
      req.session.userId = user.id;
      res.json({ user: { id: user.id, username: user.username } });
    } catch (error) {
      console.error("Login error:", error);
      res.status(400).json({ error: "Ошибка входа" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Ошибка выхода" });
      }
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.json({ user: null });
    }
    
    const user = await storage.getUserById(req.session.userId);
    if (!user) {
      return res.json({ user: null });
    }
    
    res.json({ user: { id: user.id, username: user.username } });
  });

  app.post("/api/generate-recipes", async (req: Request, res: Response) => {
    try {
      const { ingredients, generateImages } = generateRecipesSchema.parse(req.body);
      const userId = req.session.userId;
      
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

      const defaultImageUrl = '/default-recipe.png';
      
      let recipesWithImages;
      if (generateImages) {
        const imagesDir = path.join(process.cwd(), 'public', 'generated-images');
        if (!fs.existsSync(imagesDir)) {
          fs.mkdirSync(imagesDir, { recursive: true });
        }

        const limit = pLimit(3);
        recipesWithImages = await Promise.all(
          (parsed.recipes || []).map((recipe: any, index: number) => 
            limit(async () => {
              let imageUrl = defaultImageUrl;
              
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
      } else {
        recipesWithImages = (parsed.recipes || []).map((recipe: any) => ({
          ...recipe,
          generatedImageUrl: defaultImageUrl
        }));
      }

      const savedRecipes = [];
      for (const recipe of recipesWithImages) {
        const saved = await storage.createRecipe({
          userId: userId || null,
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

      await storage.incrementRecipesGenerated(userId);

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
      const userId = req.session.userId;
      const recipes = await storage.getRecentRecipes(50, userId);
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
      const userId = req.session.userId;
      
      const rating = await storage.createRating({
        recipeId,
        userId: userId || null,
        stars: Math.min(5, Math.max(1, stars)),
        comment: comment || null,
      }, userId);
      
      console.log("User feedback received:", { recipeId, stars, comment, userId });
      
      res.json(rating);
    } catch (error) {
      console.error("Error creating rating:", error);
      res.status(500).json({ error: "Failed to create rating" });
    }
  });

  app.get("/api/stats", async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId;
      const stats = await storage.getOrCreateStats(userId);
      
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
