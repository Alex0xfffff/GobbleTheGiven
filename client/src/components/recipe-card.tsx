import { type Recipe } from '@/lib/api';
import { Clock, Flame, ChefHat, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

interface RecipeCardProps {
  recipe: Recipe;
  index: number;
}

const categoryColors: Record<string, string> = {
  'Простой': 'bg-green-500/90',
  'Интересный': 'bg-blue-500/90',
  'Экзотический': 'bg-purple-500/90',
};

export function RecipeCard({ recipe, index }: RecipeCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -5 }}
    >
      <Link href={`/recipe/${recipe.id}`}>
        <Card className="h-full overflow-hidden cursor-pointer group border-transparent hover:border-primary/20 hover:shadow-lg transition-all duration-300">
          <div className="relative aspect-[4/3] overflow-hidden">
            <img 
              src={recipe.imageUrl || '/default-recipe.png'} 
              alt={recipe.title} 
              className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                if (!target.src.includes('placeholder')) {
                   // Only fallback to placeholder if the local default-recipe.png also fails
                   target.src = 'https://placehold.co/600x400?text=Recipe';
                }
              }}
            />
            <div className="absolute top-2 right-2">
              <Badge className={`${categoryColors[recipe.category] || 'bg-secondary/90'} text-white border-0`}>
                {recipe.category}
              </Badge>
            </div>
          </div>
          
          <CardHeader className="p-4 pb-2">
            <CardTitle className="font-serif text-xl line-clamp-1 group-hover:text-primary transition-colors">
              {recipe.title}
            </CardTitle>
            <CardDescription className="line-clamp-2 text-sm mt-1">
              {recipe.description}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-4 pt-2">
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-primary" />
                <span>{recipe.time}</span>
              </div>
              <div className="flex items-center gap-1">
                <Flame className="w-4 h-4 text-orange-500" />
                <span>{recipe.calories} ккал</span>
              </div>
            </div>
            
            {/* КБЖУ */}
            <div className="mt-3 flex gap-2 text-xs">
              <span className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 px-2 py-0.5 rounded">Б: {recipe.protein}г</span>
              <span className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 px-2 py-0.5 rounded">Ж: {recipe.fat}г</span>
              <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded">У: {recipe.carbs}г</span>
            </div>
          </CardContent>
          
          <CardFooter className="p-4 pt-0">
            <Button variant="ghost" className="w-full justify-between group-hover:text-primary pl-0 hover:bg-transparent">
              Смотреть рецепт
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </Button>
          </CardFooter>
        </Card>
      </Link>
    </motion.div>
  );
}
