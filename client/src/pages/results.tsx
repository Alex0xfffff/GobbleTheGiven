import { useEffect, useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import { Layout } from '@/components/layout';
import { searchRecipes, Recipe } from '@/lib/mock-api';
import { RecipeCard } from '@/components/recipe-card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Sparkles, Filter } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Results() {
  const [location, setLocation] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const ingredientsStr = params.get('ingredients') || '';
  const ingredients = ingredientsStr.split(',').filter(Boolean);

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (ingredients.length === 0) {
      setLocation('/');
      return;
    }

    const fetchRecipes = async () => {
      setLoading(true);
      try {
        const data = await searchRecipes(ingredients);
        setRecipes(data);
      } catch (error) {
        console.error("Failed to fetch recipes", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipes();
  }, [ingredientsStr, setLocation]);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div>
            <Button 
              variant="ghost" 
              className="pl-0 hover:bg-transparent text-muted-foreground hover:text-foreground mb-2"
              onClick={() => setLocation('/')}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Назад к поиску
            </Button>
            <h1 className="text-3xl md:text-4xl font-serif font-bold">
              Рецепты для вас
            </h1>
            <p className="text-muted-foreground mt-2">
              На основе: <span className="font-medium text-foreground">{ingredients.join(', ')}</span>
            </p>
          </div>
          
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" />
            Фильтры
          </Button>
        </div>

        {/* Results Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-48 w-full rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <motion.div 
              layout 
              className="col-span-full mb-4 bg-primary/5 border border-primary/20 p-4 rounded-xl flex items-center gap-4 text-primary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <Sparkles className="h-6 w-6" />
              <div>
                <p className="font-bold">AI Совет:</p>
                <p className="text-sm opacity-90">Добавьте немного чеснока к этим ингредиентам для усиления аромата!</p>
              </div>
            </motion.div>
            
            {recipes.map((recipe, index) => (
              <RecipeCard key={recipe.id} recipe={recipe} index={index} />
            ))}
          </div>
        )}

        {!loading && recipes.length === 0 && (
          <div className="text-center py-20">
            <p className="text-xl text-muted-foreground">Мы не нашли рецептов с этими ингредиентами :(</p>
            <Button className="mt-4" onClick={() => setLocation('/')}>Попробовать другие ингредиенты</Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
