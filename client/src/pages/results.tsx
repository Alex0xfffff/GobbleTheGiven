import { useEffect, useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import { Layout } from '@/components/layout';
import { generateRecipes, type Recipe } from '@/lib/api';
import { RecipeCard } from '@/components/recipe-card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Sparkles, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Results() {
  const [location, setLocation] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const ingredientsStr = params.get('ingredients') || '';
  const ingredients = ingredientsStr.split(',').filter(Boolean);
  const shouldGenerateImages = params.get('images') === 'true';

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  useEffect(() => {
    if (ingredients.length === 0) {
      setLocation('/');
      return;
    }

    const fetchRecipes = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await generateRecipes(ingredients, shouldGenerateImages);
        setRecipes(data);
      } catch (err) {
        console.error("Failed to generate recipes", err);
        setError("Не удалось сгенерировать рецепты. Попробуйте ещё раз.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecipes();
  }, [ingredientsStr, shouldGenerateImages, setLocation]);

  const filteredRecipes = activeCategory === 'all' 
    ? recipes 
    : recipes.filter(r => r.category === activeCategory);

  const categories = ['all', 'Простой', 'Интересный', 'Экзотический'];
  const categoryLabels: Record<string, string> = {
    'all': 'Все',
    'Простой': 'Простые',
    'Интересный': 'Интересные',
    'Экзотический': 'Экзотические'
  };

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
        </div>

        {/* Category Tabs */}
        {!loading && recipes.length > 0 && (
          <Tabs value={activeCategory} onValueChange={setActiveCategory}>
            <TabsList className="grid w-full max-w-md grid-cols-4">
              {categories.map(cat => (
                <TabsTrigger key={cat} value={cat} className="text-xs sm:text-sm">
                  {categoryLabels[cat]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        )}

        {/* Results Grid */}
        {loading ? (
          <div className="space-y-6">
            <motion.div 
              className="bg-primary/5 border border-primary/20 p-4 rounded-xl flex items-center gap-4 text-primary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <Sparkles className="h-6 w-6 animate-pulse" />
              <div>
                <p className="font-bold">AI Шеф готовит...</p>
                <p className="text-sm opacity-90">Создаём уникальные рецепты из ваших ингредиентов. Это займёт 10-15 секунд.</p>
              </div>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-48 w-full rounded-xl" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-xl text-destructive mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>Попробовать снова</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipes.map((recipe, index) => (
              <RecipeCard key={recipe.id} recipe={recipe} index={index} />
            ))}
          </div>
        )}

        {!loading && !error && filteredRecipes.length === 0 && recipes.length > 0 && (
          <div className="text-center py-10">
            <p className="text-muted-foreground">Нет рецептов в этой категории</p>
          </div>
        )}

        {!loading && recipes.length === 0 && !error && (
          <div className="text-center py-20">
            <p className="text-xl text-muted-foreground">Мы не нашли рецептов с этими ингредиентами :(</p>
            <Button className="mt-4" onClick={() => setLocation('/')}>Попробовать другие ингредиенты</Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
