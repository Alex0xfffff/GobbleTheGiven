import { db } from "./db";
import { 
  recipes, ratings, userStats, users,
  type Recipe, type InsertRecipe,
  type Rating, type InsertRating,
  type UserStats, type User, type InsertUser
} from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";

export interface RatingWithUser extends Rating {
  username: string | null;
}

export interface RatingWithRecipe extends Rating {
  recipeTitle: string | null;
}

export interface WeeklyActivity {
  day: string;
  count: number;
}

export interface IStorage {
  createUser(user: InsertUser): Promise<User>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserById(id: string): Promise<User | undefined>;
  
  createRecipe(recipe: InsertRecipe): Promise<Recipe>;
  getRecipe(id: number): Promise<Recipe | undefined>;
  getRecentRecipes(limit?: number, userId?: string): Promise<Recipe[]>;
  searchRecipesByIngredients(ingredients: string[]): Promise<Recipe[]>;
  getWeeklyActivity(userId?: string): Promise<WeeklyActivity[]>;
  getTotalRecipesCount(userId?: string): Promise<number>;
  
  createRating(rating: InsertRating, userId?: string): Promise<Rating>;
  getRatingsByRecipe(recipeId: number): Promise<RatingWithUser[]>;
  getRatingsByUser(userId: string): Promise<RatingWithRecipe[]>;
  getRecentRatings(limit: number): Promise<RatingWithRecipe[]>;
  getAverageRating(recipeId: number): Promise<number>;
  
  getOrCreateStats(userId?: string): Promise<UserStats>;
  incrementRecipesGenerated(recipeCount: number, userId?: string): Promise<void>;
  incrementGenerationRequests(userId?: string): Promise<void>;
  updateCookedCuisineCounts(category: string, userId?: string): Promise<void>;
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

  async getWeeklyActivity(userId?: string): Promise<WeeklyActivity[]> {
    const dayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);
    
    const dayBuckets: Map<string, Set<string>> = new Map();
    for (let i = 0; i < 7; i++) {
      const date = new Date(sevenDaysAgo);
      date.setDate(date.getDate() + i);
      const dateKey = date.toISOString().split('T')[0];
      dayBuckets.set(dateKey, new Set());
    }
    
    let query = db.select({
      createdAt: recipes.createdAt
    }).from(recipes);
    
    if (userId) {
      query = query.where(eq(recipes.userId, userId)) as typeof query;
    }
    
    const recentRecipes = await query;
    
    for (const recipe of recentRecipes) {
      const recipeDate = recipe.createdAt.toISOString().split('T')[0];
      if (dayBuckets.has(recipeDate)) {
        const minuteKey = recipe.createdAt.toISOString().slice(0, 16);
        dayBuckets.get(recipeDate)!.add(minuteKey);
      }
    }
    
    const result: WeeklyActivity[] = [];
    const sortedDates = Array.from(dayBuckets.keys()).sort();
    for (const dateKey of sortedDates) {
      const date = new Date(dateKey);
      const dayIndex = date.getDay();
      result.push({
        day: dayNames[dayIndex],
        count: dayBuckets.get(dateKey)?.size || 0
      });
    }
    
    return result;
  }

  async createRating(rating: InsertRating, userId?: string): Promise<Rating> {
    const [newRating] = await db.insert(ratings).values(rating).returning();
    await this.updateRatingStats(rating.stars, userId);
    return newRating;
  }

  async getRatingsByRecipe(recipeId: number): Promise<RatingWithUser[]> {
    const result = await db
      .select({
        id: ratings.id,
        recipeId: ratings.recipeId,
        userId: ratings.userId,
        stars: ratings.stars,
        comment: ratings.comment,
        createdAt: ratings.createdAt,
        username: users.username,
      })
      .from(ratings)
      .leftJoin(users, eq(ratings.userId, users.id))
      .where(eq(ratings.recipeId, recipeId))
      .orderBy(desc(ratings.createdAt));
    
    return result;
  }

  async getRatingsByUser(userId: string): Promise<RatingWithRecipe[]> {
    const result = await db
      .select({
        id: ratings.id,
        recipeId: ratings.recipeId,
        userId: ratings.userId,
        stars: ratings.stars,
        comment: ratings.comment,
        createdAt: ratings.createdAt,
        recipeTitle: recipes.title,
      })
      .from(ratings)
      .leftJoin(recipes, eq(ratings.recipeId, recipes.id))
      .where(eq(ratings.userId, userId))
      .orderBy(desc(ratings.createdAt));
    
    return result;
  }

  async getRecentRatings(limit: number): Promise<RatingWithRecipe[]> {
    const result = await db
      .select({
        id: ratings.id,
        recipeId: ratings.recipeId,
        userId: ratings.userId,
        stars: ratings.stars,
        comment: ratings.comment,
        createdAt: ratings.createdAt,
        recipeTitle: recipes.title,
        username: users.username,
      })
      .from(ratings)
      .leftJoin(recipes, eq(ratings.recipeId, recipes.id))
      .leftJoin(users, eq(ratings.userId, users.id))
      .orderBy(desc(ratings.createdAt))
      .limit(limit);
    
    return result as any;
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
    
    // System-wide stats (userId is null)
    const [existing] = await db.select().from(userStats).where(sql`${userStats.userId} IS NULL`);
    if (existing) return existing;
    
    const [newStats] = await db.insert(userStats).values({
      userId: null,
      recipesGenerated: 0,
      totalRatings: 0,
      sumRatings: 0,
      cuisineCounts: {},
    }).returning();
    return newStats;
  }

  async getTotalRecipesCount(userId?: string): Promise<number> {
    if (userId) {
      const result = await db.select({ count: sql<number>`count(*)::int` })
        .from(recipes)
        .where(eq(recipes.userId, userId));
      return result[0]?.count || 0;
    }
    const result = await db.select({ count: sql<number>`count(*)::int` }).from(recipes);
    return result[0]?.count || 0;
  }

  async incrementRecipesGenerated(recipeCount: number, userId?: string): Promise<void> {
    const stats = await this.getOrCreateStats(userId);
    await db.update(userStats)
      .set({ 
        recipesGenerated: stats.recipesGenerated + recipeCount,
        updatedAt: new Date()
      })
      .where(eq(userStats.id, stats.id));
  }

  async incrementGenerationRequests(userId?: string): Promise<void> {
    const stats = await this.getOrCreateStats(userId);
    await db.update(userStats)
      .set({ 
        generationRequests: (stats.generationRequests || 0) + 1,
        updatedAt: new Date()
      })
      .where(eq(userStats.id, stats.id));
  }

  async updateCookedCuisineCounts(category: string, userId?: string): Promise<void> {
    // Update user-specific stats if userId provided
    if (userId) {
      const stats = await this.getOrCreateStats(userId);
      const counts = ((stats as any).cookedCuisineCounts as Record<string, number>) || {};
      counts[category] = (counts[category] || 0) + 1;
      
      await db.update(userStats)
        .set({ 
          cookedCuisineCounts: counts,
          updatedAt: new Date()
        })
        .where(eq(userStats.id, stats.id));
    }
    
    // Always update system-wide stats
    const systemStats = await this.getOrCreateStats(undefined);
    const systemCounts = ((systemStats as any).cookedCuisineCounts as Record<string, number>) || {};
    systemCounts[category] = (systemCounts[category] || 0) + 1;
    
    await db.update(userStats)
      .set({ 
        cookedCuisineCounts: systemCounts,
        updatedAt: new Date()
      })
      .where(eq(userStats.id, systemStats.id));
  }

  async updateRatingStats(stars: number, userId?: string): Promise<void> {
    // Update user-specific stats if userId provided
    if (userId) {
      const stats = await this.getOrCreateStats(userId);
      await db.update(userStats)
        .set({ 
          totalRatings: stats.totalRatings + 1,
          sumRatings: stats.sumRatings + stars,
          updatedAt: new Date()
        })
        .where(eq(userStats.id, stats.id));
    }
    
    // Always update system-wide stats
    const systemStats = await this.getOrCreateStats(undefined);
    await db.update(userStats)
      .set({ 
        totalRatings: systemStats.totalRatings + 1,
        sumRatings: systemStats.sumRatings + stars,
        updatedAt: new Date()
      })
      .where(eq(userStats.id, systemStats.id));
  }
}

export const storage = new DatabaseStorage();
