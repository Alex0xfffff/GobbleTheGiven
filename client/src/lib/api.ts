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
  ratings?: Rating[];
}

export interface Rating {
  id: number;
  recipeId: number;
  stars: number;
  comment: string | null;
  createdAt: string;
}

export interface UserStats {
  recipesGenerated: number;
  averageRating: number;
  totalRatings: number;
  favoriteCuisines: { name: string; count: number; color: string }[];
  weeklyActivity: { day: string; count: number }[];
}

const RECIPE_IMAGES: Record<string, string> = {
  'Простой': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800',
  'Интересный': 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&q=80&w=800',
  'Экзотический': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=800',
};

export async function generateRecipes(ingredients: string[]): Promise<Recipe[]> {
  const response = await fetch('/api/generate-recipes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ingredients }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to generate recipes');
  }
  
  const data = await response.json();
  return data.recipes.map((r: Recipe) => ({
    ...r,
    imageUrl: r.imageUrl || RECIPE_IMAGES[r.category] || RECIPE_IMAGES['Интересный'],
  }));
}

export async function getRecipe(id: number): Promise<Recipe> {
  const response = await fetch(`/api/recipes/${id}`);
  
  if (!response.ok) {
    throw new Error('Recipe not found');
  }
  
  const recipe = await response.json();
  return {
    ...recipe,
    imageUrl: recipe.imageUrl || RECIPE_IMAGES[recipe.category] || RECIPE_IMAGES['Интересный'],
  };
}

export async function getRecentRecipes(): Promise<Recipe[]> {
  const response = await fetch('/api/recipes');
  
  if (!response.ok) {
    throw new Error('Failed to fetch recipes');
  }
  
  const data = await response.json();
  return data.recipes.map((r: Recipe) => ({
    ...r,
    imageUrl: r.imageUrl || RECIPE_IMAGES[r.category] || RECIPE_IMAGES['Интересный'],
  }));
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
