import { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { Layout } from '@/components/layout';
import { getRecipeById, Recipe } from '@/lib/mock-api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { Clock, Flame, Users, Share2, Heart, Printer, ChefHat } from 'lucide-react';
import { motion } from 'framer-motion';
import { Separator } from '@/components/ui/separator';

export default function RecipeDetails() {
  const [, params] = useRoute('/recipe/:id');
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params?.id) {
      setLoading(true);
      getRecipeById(params.id).then(data => {
        setRecipe(data || null);
        setLoading(false);
      });
    }
  }, [params?.id]);

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto space-y-8 animate-pulse">
          <Skeleton className="h-[400px] w-full rounded-3xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!recipe) return <Layout><div>Рецепт не найден</div></Layout>;

  return (
    <Layout>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl mx-auto"
      >
        {/* Header Image */}
        <div className="relative h-[400px] w-full rounded-3xl overflow-hidden mb-8 shadow-2xl group">
          <img 
            src={recipe.image} 
            alt={recipe.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          
          <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
            <div className="flex gap-2 mb-4">
              {recipe.tags.map(tag => (
                <Badge key={tag} className="bg-white/20 backdrop-blur-md text-white border-0 hover:bg-white/30">
                  {tag}
                </Badge>
              ))}
              {recipe.isAiGenerated && (
                <Badge className="bg-primary text-white border-0">
                  <ChefHat className="w-3 h-3 mr-1" /> AI Авторский
                </Badge>
              )}
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-2">{recipe.title}</h1>
            <p className="text-lg text-white/80 max-w-2xl">{recipe.description}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-[1fr_300px] gap-12">
          {/* Main Content */}
          <div className="space-y-10">
            {/* Meta Stats */}
            <div className="flex items-center justify-between p-6 bg-card rounded-2xl border shadow-sm">
              <div className="flex items-center gap-2">
                <div className="p-3 bg-primary/10 rounded-full text-primary">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Время</p>
                  <p className="font-bold">{recipe.time}</p>
                </div>
              </div>
              <div className="h-10 w-[1px] bg-border" />
              <div className="flex items-center gap-2">
                <div className="p-3 bg-orange-100 rounded-full text-orange-500">
                  <Flame className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Калории</p>
                  <p className="font-bold">{recipe.calories}</p>
                </div>
              </div>
              <div className="h-10 w-[1px] bg-border" />
              <div className="flex items-center gap-2">
                <div className="p-3 bg-blue-100 rounded-full text-blue-500">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Порции</p>
                  <p className="font-bold">2-4</p>
                </div>
              </div>
            </div>

            {/* Ingredients */}
            <section>
              <h2 className="text-2xl font-serif font-bold mb-6 flex items-center gap-2">
                Ингредиенты
                <span className="text-sm font-sans font-normal text-muted-foreground bg-muted px-2 py-1 rounded-full">
                  {recipe.ingredients.length} шт
                </span>
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {recipe.ingredients.map((ing, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <Checkbox id={`ing-${i}`} className="w-5 h-5 rounded-full border-2" />
                    <label 
                      htmlFor={`ing-${i}`} 
                      className="flex-1 cursor-pointer font-medium peer-data-[state=checked]:line-through peer-data-[state=checked]:text-muted-foreground"
                    >
                      {ing}
                    </label>
                  </div>
                ))}
              </div>
            </section>

            <Separator />

            {/* Steps */}
            <section>
              <h2 className="text-2xl font-serif font-bold mb-6">Инструкция</h2>
              <div className="space-y-8">
                {recipe.steps.map((step, i) => (
                  <div key={i} className="flex gap-6 group">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-secondary/10 text-secondary font-bold text-xl flex items-center justify-center border-2 border-secondary/20 group-hover:bg-secondary group-hover:text-white transition-colors">
                      {i + 1}
                    </div>
                    <div className="pt-1 space-y-2">
                      <p className="text-lg leading-relaxed">{step}</p>
                      {/* Optional: Add timer buttons here for specific steps if needed */}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="sticky top-24 space-y-6">
              <Button size="lg" className="w-full h-12 text-lg" onClick={() => alert('В разработке')}>
                <Heart className="mr-2 h-5 w-5" /> Сохранить в избранное
              </Button>
              <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" onClick={() => alert('Ссылка скопирована')}>
                  <Share2 className="mr-2 h-4 w-4" /> Поделиться
                </Button>
                <Button variant="outline">
                  <Printer className="mr-2 h-4 w-4" /> Печать
                </Button>
              </div>

              {/* Promo / Tip Card */}
              <div className="bg-muted p-6 rounded-2xl">
                <h3 className="font-bold mb-2">Совет от Шефа</h3>
                <p className="text-sm text-muted-foreground">
                  Если заменить половину масла на яблочное пюре, выпечка останется влажной, но станет менее калорийной!
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Layout>
  );
}
