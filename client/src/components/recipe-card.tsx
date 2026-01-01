import { Recipe } from '@/lib/mock-api';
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
              src={recipe.image} 
              alt={recipe.title} 
              className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute top-2 right-2 flex gap-1">
              {recipe.tags.slice(0, 2).map(tag => (
                <Badge key={tag} variant="secondary" className="backdrop-blur-md bg-secondary/90 text-white border-0">
                  {tag}
                </Badge>
              ))}
            </div>
            {recipe.isAiGenerated && (
              <div className="absolute bottom-2 left-2">
                 <Badge variant="default" className="bg-primary/90 text-white border-0 gap-1">
                    <ChefHat className="w-3 h-3" /> AI Шеф
                 </Badge>
              </div>
            )}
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
