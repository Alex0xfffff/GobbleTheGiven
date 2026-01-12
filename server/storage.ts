import { db } from "./db";
import { 
  recipes, ratings, userStats, users,
  type Recipe, type InsertRecipe,
  type Rating, type InsertRating,
  type UserStats, type User, type InsertUser
} from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  createUser(user: InsertUser): Promise<User>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserById(id: string): Promise<User | undefined>;
  
  createRecipe(recipe: InsertRecipe): Promise<Recipe>;
  getRecipe(id: number): Promise<Recipe | undefined>;
  getRecentRecipes(limit?: number, userId?: string): Promise<Recipe[]>;
  searchRecipesByIngredients(ingredients: string[]): Promise<Recipe[]>;
  
  createRating(rating: InsertRating, userId?: string): Promise<Rating>;
  getRatingsByRecipe(recipeId: number): Promise<Rating[]>;
  getAverageRating(recipeId: number): Promise<number>;
  
  getOrCreateStats(userId?: string): Promise<UserStats>;
  incrementRecipesGenerated(userId?: string): Promise<void>;
  updateCuisineCounts(cuisine: string, userId?: string): Promise<void>;
  updateRatingStats(stars: number, userId?: string): Promise<void>;
}

class DatabaseStorage implements IStorage {
  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async createRecipe(recipe: InsertRecipe): Promise<Recipe> {
    const [newRecipe] = await db.insert(recipes).values(recipe).returning();
    return newRecipe;
  }

  async getRecipe(id: number): Promise<Recipe | undefined> {
    const [recipe] = await db.select().from(recipes).where(eq(recipes.id, id));
    return recipe;
  }

  async getRecentRecipes(limit = 20, userId?: string): Promise<Recipe[]> {
    if (userId) {
      return db.select().from(recipes).where(eq(recipes.userId, userId)).orderBy(desc(recipes.createdAt)).limit(limit);
    }
    return db.select().from(recipes).orderBy(desc(recipes.createdAt)).limit(limit);
  }

  async searchRecipesByIngredients(ingredients: string[]): Promise<Recipe[]> {
    return db.select().from(recipes).orderBy(desc(recipes.createdAt)).limit(50);
  }

  async createRating(rating: InsertRating, userId?: string): Promise<Rating> {
    const [newRating] = await db.insert(ratings).values(rating).returning();
    await this.updateRatingStats(rating.stars, userId);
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

  async getOrCreateStats(userId?: string): Promise<UserStats> {
    if (userId) {
      const [existing] = await db.select().from(userStats).where(eq(userStats.userId, userId));
      if (existing) return existing;
      
      const [newStats] = await db.insert(userStats).values({
        userId,
        recipesGenerated: 0,
        totalRatings: 0,
        sumRatings: 0,
        cuisineCounts: {},
      }).returning();
      return newStats;
    }
    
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

  async incrementRecipesGenerated(userId?: string): Promise<void> {
    const stats = await this.getOrCreateStats(userId);
    await db.update(userStats)
      .set({ 
        recipesGenerated: stats.recipesGenerated + 1,
        updatedAt: new Date()
      })
      .where(eq(userStats.id, stats.id));
  }

  async updateCuisineCounts(cuisine: string, userId?: string): Promise<void> {
    const stats = await this.getOrCreateStats(userId);
    const counts = (stats.cuisineCounts as Record<string, number>) || {};
    counts[cuisine] = (counts[cuisine] || 0) + 1;
    
    await db.update(userStats)
      .set({ 
        cuisineCounts: counts,
        updatedAt: new Date()
      })
      .where(eq(userStats.id, stats.id));
  }

  async updateRatingStats(stars: number, userId?: string): Promise<void> {
    const stats = await this.getOrCreateStats(userId);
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
