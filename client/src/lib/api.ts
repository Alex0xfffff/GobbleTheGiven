export interface RecipeRating {
  id: number;
  recipeId: number;
  stars: number;
  comment: string | null;
  createdAt: string;
  username: string | null;
}

export interface Recipe {
  id: number;
  title: string;
  description: string;
  category: string;
  ingredients: string[];
  steps: string[];
  time: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  tips: string | null;
  substitutions: string | null;
  imageUrl: string | null;
  sourceIngredients: string[];
  createdAt: string;
  averageRating?: number;
  ratings?: RecipeRating[];
}

export interface Rating {
  id: number;
  recipeId: number;
  stars: number;
  comment: string | null;
  createdAt: string;
  username?: string | null;
}

export interface UserRating extends Rating {
  recipeTitle: string | null;
}

export interface UserStats {
  recipesGenerated: number;
  generationRequests: number;
  averageRating: number;
  totalRatings: number;
  favoriteCuisines: { name: string; count: number; color: string }[];
  weeklyActivity: { day: string; count: number }[];
}

export async function generateRecipes(ingredients: string[], generateImages: boolean = false): Promise<Recipe[]> {
  const response = await fetch('/api/generate-recipes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ingredients, generateImages }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to generate recipes');
  }
  
  const data = await response.json();
  return data.recipes;
}

export async function getRecipe(id: number): Promise<Recipe> {
  const response = await fetch(`/api/recipes/${id}`);
  
  if (!response.ok) {
    throw new Error('Recipe not found');
  }
  
  return response.json();
}

export async function getRecentRecipes(): Promise<Recipe[]> {
  const response = await fetch('/api/recipes');
  
  if (!response.ok) {
    throw new Error('Failed to fetch recipes');
  }
  
  const data = await response.json();
  return data.recipes;
}

export async function rateRecipe(recipeId: number, stars: number, comment?: string): Promise<Rating> {
  const response = await fetch(`/api/recipes/${recipeId}/rate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stars, comment }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to rate recipe');
  }
  
  return response.json();
}

export async function sendFeedback(recipeId: number, feedback: string): Promise<void> {
  await fetch('/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipeId, feedback }),
  });
}

export async function getUserStats(): Promise<UserStats> {
  const response = await fetch('/api/stats');
  
  if (!response.ok) {
    throw new Error('Failed to fetch stats');
  }
  
  return response.json();
}

export async function getUserRatings(): Promise<UserRating[]> {
  const response = await fetch('/api/ratings/me');
  
  if (!response.ok) {
    throw new Error('Failed to fetch ratings');
  }
  
  const data = await response.json();
  return data.ratings;
}

export interface RecentRating extends UserRating {
  username: string | null;
}

export async function getRecentRatings(): Promise<RecentRating[]> {
  const response = await fetch('/api/ratings/recent');
  
  if (!response.ok) {
    throw new Error('Failed to fetch ratings');
  }
  
  const data = await response.json();
  return data.ratings;
}
