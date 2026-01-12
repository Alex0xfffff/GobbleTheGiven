import { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { Layout } from '@/components/layout';
import { getRecipe, rateRecipe, sendFeedback, type Recipe } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Clock, Flame, Users, Share2, Heart, Star, MessageSquare, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

const categoryColors: Record<string, string> = {
  'Простой': 'bg-green-500',
  'Интересный': 'bg-blue-500',
  'Экзотический': 'bg-purple-500',
};

export default function RecipeDetails() {
  const [, params] = useRoute('/recipe/:id');
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [feedback, setFeedback] = useState('');
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (params?.id) {
      setLoading(true);
      getRecipe(parseInt(params.id)).then(data => {
        setRecipe(data);
        setLoading(false);
      }).catch(() => {
        setLoading(false);
      });
    }
  }, [params?.id]);

  const handleRate = async () => {
    if (!recipe || userRating === 0) return;
    try {
      await rateRecipe(recipe.id, userRating, comment);
      setRatingSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/ratings/me"] });
      toast({
        title: "Спасибо за оценку!",
        description: "Ваш отзыв поможет улучшить рецепты."
      });
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось отправить оценку.",
        variant: "destructive"
      });
    }
  };

  const handleFeedback = async () => {
    if (!recipe || !feedback.trim()) return;
    try {
      await sendFeedback(recipe.id, feedback);
      setFeedback('');
      toast({
        title: "Отправлено!",
        description: "Ваши предложения учтены для улучшения AI."
      });
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось отправить обратную связь.",
        variant: "destructive"
      });
    }
  };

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

  if (!recipe) return <Layout><div className="text-center py-20">Рецепт не найден</div></Layout>;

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
            src={recipe.imageUrl || '/default-recipe.png'} 
            alt={recipe.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/default-recipe.png';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          
          <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
            <div className="flex gap-2 mb-4">
              <Badge className={`${categoryColors[recipe.category] || 'bg-secondary'} text-white border-0`}>
                {recipe.category}
              </Badge>
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-2">{recipe.title}</h1>
            <p className="text-lg text-white/80 max-w-2xl">{recipe.description}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-[1fr_300px] gap-12">
          {/* Main Content */}
          <div className="space-y-10">
            {/* Meta Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-card rounded-xl border text-center">
                <Clock className="w-6 h-6 mx-auto mb-2 text-primary" />
                <p className="text-sm text-muted-foreground">Время</p>
                <p className="font-bold">{recipe.time}</p>
              </div>
              <div className="p-4 bg-card rounded-xl border text-center">
                <Flame className="w-6 h-6 mx-auto mb-2 text-orange-500" />
                <p className="text-sm text-muted-foreground">Калории</p>
                <p className="font-bold">{recipe.calories} ккал</p>
              </div>
              <div className="p-4 bg-card rounded-xl border text-center">
                <Users className="w-6 h-6 mx-auto mb-2 text-blue-500" />
                <p className="text-sm text-muted-foreground">Порции</p>
                <p className="font-bold">2-4</p>
              </div>
              <div className="p-4 bg-card rounded-xl border text-center">
                <Star className="w-6 h-6 mx-auto mb-2 text-yellow-500" />
                <p className="text-sm text-muted-foreground">Рейтинг</p>
                <p className="font-bold">{recipe.averageRating || '—'}</p>
              </div>
            </div>

            {/* КБЖУ Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">КБЖУ на 100г</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-orange-500">{recipe.calories}</p>
                    <p className="text-sm text-muted-foreground">ккал</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-red-500">{recipe.protein}</p>
                    <p className="text-sm text-muted-foreground">белки</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-yellow-500">{recipe.fat}</p>
                    <p className="text-sm text-muted-foreground">жиры</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-blue-500">{recipe.carbs}</p>
                    <p className="text-sm text-muted-foreground">углеводы</p>
                  </div>
                </div>
              </CardContent>
            </Card>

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
                      className="flex-1 cursor-pointer font-medium"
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
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Tips & Substitutions */}
            {(recipe.tips || recipe.substitutions) && (
              <>
                <Separator />
                <section className="space-y-6">
                  {recipe.tips && (
                    <Card className="border-primary/20 bg-primary/5">
                      <CardContent className="p-6 flex gap-4">
                        <Lightbulb className="w-6 h-6 text-primary flex-shrink-0" />
                        <div>
                          <h3 className="font-bold mb-2">Совет от Шефа</h3>
                          <p className="text-muted-foreground">{recipe.tips}</p>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  {recipe.substitutions && (
                    <Card>
                      <CardContent className="p-6">
                        <h3 className="font-bold mb-2">Замены ингредиентов</h3>
                        <p className="text-muted-foreground">{recipe.substitutions}</p>
                      </CardContent>
                    </Card>
                  )}
                </section>
              </>
            )}

            {/* Reviews Section */}
            {recipe.ratings && recipe.ratings.length > 0 && (
              <>
                <Separator />
                <section>
                  <h2 className="text-2xl font-serif font-bold mb-6 flex items-center gap-2">
                    Отзывы
                    <span className="text-sm font-sans font-normal text-muted-foreground bg-muted px-2 py-1 rounded-full">
                      {recipe.ratings.length}
                    </span>
                  </h2>
                  <div className="space-y-4">
                    {recipe.ratings.map((rating) => (
                      <Card key={rating.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-primary font-bold">
                                {rating.username ? rating.username[0].toUpperCase() : '?'}
                              </span>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-medium">{rating.username || 'Гость'}</span>
                                <div className="flex gap-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      className={`w-4 h-4 ${star <= rating.stars ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`}
                                    />
                                  ))}
                                </div>
                              </div>
                              {rating.comment && (
                                <p className="text-muted-foreground mt-2">{rating.comment}</p>
                              )}
                              <p className="text-xs text-muted-foreground mt-2">
                                {new Date(rating.createdAt).toLocaleDateString('ru-RU')}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="sticky top-24 space-y-6">
              <Button size="lg" className="w-full h-12 text-lg" onClick={() => alert('В разработке')}>
                <Heart className="mr-2 h-5 w-5" /> Сохранить
              </Button>
              <Button variant="outline" className="w-full" onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                toast({ title: "Ссылка скопирована!" });
              }}>
                <Share2 className="mr-2 h-4 w-4" /> Поделиться
              </Button>

              {/* Rating Section */}
              {!ratingSubmitted ? (
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <h3 className="font-bold flex items-center gap-2">
                      <Star className="w-5 h-5 text-yellow-500" />
                      Оцените рецепт
                    </h3>
                    <div className="flex gap-1 justify-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setUserRating(star)}
                          className="transition-transform hover:scale-110"
                        >
                          <Star 
                            className={`w-8 h-8 ${
                              star <= (hoverRating || userRating)
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-muted-foreground'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <Textarea 
                      placeholder="Ваш отзыв (необязательно)..." 
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={3}
                    />
                    <Button onClick={handleRate} disabled={userRating === 0} className="w-full">
                      Отправить оценку
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Card className="border-green-500/30 bg-green-50 dark:bg-green-900/10">
                  <CardContent className="p-6 text-center">
                    <p className="text-green-600 dark:text-green-400 font-medium">Спасибо за вашу оценку!</p>
                  </CardContent>
                </Card>
              )}

              {/* AI Feedback */}
              <Card>
                <CardContent className="p-6 space-y-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-primary" />
                    Улучшить AI
                  </h3>
                  <p className="text-sm text-muted-foreground">Есть предложения? Напишите, и наш AI станет лучше!</p>
                  <Textarea 
                    placeholder="Например: добавить меньше соли..." 
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows={3}
                  />
                  <Button variant="outline" onClick={handleFeedback} disabled={!feedback.trim()} className="w-full">
                    Отправить
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </motion.div>
    </Layout>
  );
}
