import { db } from "./db";
import { 
  recipes, ratings, userStats,
  type Recipe, type InsertRecipe,
  type Rating, type InsertRating,
  type UserStats
} from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  createRecipe(recipe: InsertRecipe): Promise<Recipe>;
  getRecipe(id: number): Promise<Recipe | undefined>;
  getRecentRecipes(limit?: number): Promise<Recipe[]>;
  searchRecipesByIngredients(ingredients: string[]): Promise<Recipe[]>;
  
  createRating(rating: InsertRating): Promise<Rating>;
  getRatingsByRecipe(recipeId: number): Promise<Rating[]>;
  getAverageRating(recipeId: number): Promise<number>;
  
  getOrCreateStats(): Promise<UserStats>;
  incrementRecipesGenerated(): Promise<void>;
  updateCuisineCounts(cuisine: string): Promise<void>;
  updateRatingStats(stars: number): Promise<void>;
}

class DatabaseStorage implements IStorage {
  async createRecipe(recipe: InsertRecipe): Promise<Recipe> {
    const [newRecipe] = await db.insert(recipes).values(recipe).returning();
    return newRecipe;
  }

  async getRecipe(id: number): Promise<Recipe | undefined> {
    const [recipe] = await db.select().from(recipes).where(eq(recipes.id, id));
    return recipe;
  }

  async getRecentRecipes(limit = 20): Promise<Recipe[]> {
    return db.select().from(recipes).orderBy(desc(recipes.createdAt)).limit(limit);
  }

  async searchRecipesByIngredients(ingredients: string[]): Promise<Recipe[]> {
    return db.select().from(recipes).orderBy(desc(recipes.createdAt)).limit(50);
  }

  async createRating(rating: InsertRating): Promise<Rating> {
    const [newRating] = await db.insert(ratings).values(rating).returning();
    await this.updateRatingStats(rating.stars);
    return newRating;
  }

  async getRatingsByRecipe(recipeId: number): Promise<Rating[]> {
    return db.select().from(ratings).where(eq(ratings.recipeId, recipeId)).orderBy(desc(ratings.createdAt));
  }

  async getAverageRating(recipeId: number): Promise<number> {
    const recipeRatings = await this.getRatingsByRecipe(recipeId);
    if (recipeRatings.length === 0) return 0;
    const sum = recipeRatings.reduce((acc, r) => acc + r.stars, 0);
    return Math.round((sum / recipeRatings.length) * 10) / 10;
  }

  async getOrCreateStats(): Promise<UserStats> {
    const [existing] = await db.select().from(userStats).limit(1);
    if (existing) return existing;
    
    const [newStats] = await db.insert(userStats).values({
      recipesGenerated: 0,
      totalRatings: 0,
      sumRatings: 0,
      cuisineCounts: {},
    }).returning();
    return newStats;
  }

  async incrementRecipesGenerated(): Promise<void> {
    const stats = await this.getOrCreateStats();
    await db.update(userStats)
      .set({ 
        recipesGenerated: stats.recipesGenerated + 1,
        updatedAt: new Date()
      })
      .where(eq(userStats.id, stats.id));
  }

  async updateCuisineCounts(cuisine: string): Promise<void> {
    const stats = await this.getOrCreateStats();
    const counts = (stats.cuisineCounts as Record<string, number>) || {};
    counts[cuisine] = (counts[cuisine] || 0) + 1;
    
    await db.update(userStats)
      .set({ 
        cuisineCounts: counts,
        updatedAt: new Date()
      })
      .where(eq(userStats.id, stats.id));
  }

  async updateRatingStats(stars: number): Promise<void> {
    const stats = await this.getOrCreateStats();
    await db.update(userStats)
      .set({ 
        totalRatings: stats.totalRatings + 1,
        sumRatings: stats.sumRatings + stars,
        updatedAt: new Date()
      })
      .where(eq(userStats.id, stats.id));
  }
}

export const storage = new DatabaseStorage();
