import { Layout } from '@/components/layout';
import { getUserStats, getUserRatings, getRecentRatings, type UserStats, type UserRating, type RecentRating } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { Loader2, TrendingUp, Award, Calendar, Star, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/auth-context';

export default function Stats() {
  const { user } = useAuth();
  const isLoggedIn = !!user;

  const { data: stats, isLoading: statsLoading } = useQuery<UserStats>({
    queryKey: ["/api/stats"],
    queryFn: getUserStats,
  });

  const { data: userRatings = [], isLoading: userRatingsLoading } = useQuery<UserRating[]>({
    queryKey: ["/api/ratings/me"],
    queryFn: getUserRatings,
    enabled: isLoggedIn,
  });

  const { data: recentRatings = [], isLoading: recentRatingsLoading } = useQuery<RecentRating[]>({
    queryKey: ["/api/ratings/recent"],
    queryFn: getRecentRatings,
    enabled: !isLoggedIn,
  });

  const ratings = isLoggedIn ? userRatings : recentRatings;
  const loading = statsLoading || (isLoggedIn ? userRatingsLoading : recentRatingsLoading);

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" data-testid="loader-stats" />
        </div>
      </Layout>
    );
  }

  if (!stats) {
    return (
      <Layout>
        <div className="text-center py-20">
          <p className="text-muted-foreground">Не удалось загрузить статистику</p>
        </div>
      </Layout>
    );
  }

  const pageTitle = isLoggedIn ? "Ваша Кулинарная Статистика" : "Кулинарная Статистика";
  const pageSubtitle = isLoggedIn 
    ? "Отслеживайте свои достижения и вкусовые предпочтения" 
    : "Общая статистика системы";

  const recipesSubtitle = isLoggedIn ? "Сгенерировано AI для вас" : "Всего в системе";
  const ratingsSubtitle = isLoggedIn ? "Рецептов оценено" : "Всего оценок в системе";

  const cuisineTitle = isLoggedIn ? "Приготовленные Рецепты" : "Популярные Категории";
  const cuisineSubtitle = isLoggedIn ? "Категории оценённых вами блюд" : "Категории оценённых блюд";
  const cuisineEmpty = isLoggedIn 
    ? "Оцените рецепты, чтобы увидеть\nваши кулинарные предпочтения" 
    : "Пока нет оценённых рецептов";

  const activityTitle = "Активность по Дням";
  const activitySubtitle = isLoggedIn ? "Сколько раз вы использовали AI" : "Использование AI в системе";

  const reviewsTitle = isLoggedIn ? "Мои Отзывы" : "Последние Отзывы";
  const reviewsSubtitle = isLoggedIn ? "История ваших оценок рецептов" : "Последние оценки в системе";
  const reviewsEmpty = isLoggedIn 
    ? { title: "Вы еще не оставляли отзывов", subtitle: "Оцените рецепты чтобы они появились здесь" }
    : { title: "Пока нет отзывов", subtitle: "Будьте первым кто оценит рецепт!" };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-serif font-bold mb-4">{pageTitle}</h1>
          <p className="text-muted-foreground">{pageSubtitle}</p>
        </div>

        {/* Top Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Всего Рецептов</CardTitle>
                <TrendingUp className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold" data-testid="text-recipes-count">{stats.recipesGenerated}</div>
                <p className="text-xs text-muted-foreground mt-1">{recipesSubtitle}</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Средний Рейтинг</CardTitle>
                <Award className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold" data-testid="text-avg-rating">{stats.averageRating || '—'}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats.totalRatings > 0 ? `На основе ${stats.totalRatings} оценок` : (isLoggedIn ? 'Оцените рецепты!' : 'Нет оценок')}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Всего Оценок</CardTitle>
                <Calendar className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold" data-testid="text-total-ratings">{stats.totalRatings}</div>
                <p className="text-xs text-muted-foreground mt-1">{ratingsSubtitle}</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="h-[400px]">
              <CardHeader>
                <CardTitle>{cuisineTitle}</CardTitle>
                <CardDescription>{cuisineSubtitle}</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                {stats.favoriteCuisines && stats.favoriteCuisines.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height="80%">
                      <PieChart>
                        <Pie
                          data={stats.favoriteCuisines}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="count"
                        >
                          {stats.favoriteCuisines.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex justify-center gap-4 text-sm flex-wrap">
                      {stats.favoriteCuisines.map(c => (
                        <div key={c.name} className="flex items-center gap-1">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                          <span>{c.name}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground text-center whitespace-pre-line">
                    {cuisineEmpty}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="h-[400px]">
              <CardHeader>
                <CardTitle>{activityTitle}</CardTitle>
                <CardDescription>{activitySubtitle}</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.weeklyActivity}>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Reviews Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                {reviewsTitle}
              </CardTitle>
              <CardDescription>{reviewsSubtitle}</CardDescription>
            </CardHeader>
            <CardContent>
              {ratings.length > 0 ? (
                <div className="space-y-4">
                  {ratings.map((rating: any) => (
                    <div key={rating.id} className="flex items-start gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors" data-testid={`card-rating-${rating.id}`}>
                      <div className="flex-shrink-0 flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${star <= rating.stars ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`}
                          />
                        ))}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Link href={`/recipe/${rating.recipeId}`}>
                            <span className="font-medium hover:text-primary cursor-pointer">
                              {rating.recipeTitle || 'Рецепт'}
                            </span>
                          </Link>
                          {!isLoggedIn && rating.username && (
                            <span className="text-xs text-muted-foreground">от {rating.username}</span>
                          )}
                        </div>
                        {rating.comment && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{rating.comment}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-2">
                          {new Date(rating.createdAt).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>{reviewsEmpty.title}</p>
                  <p className="text-sm">{reviewsEmpty.subtitle}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}
