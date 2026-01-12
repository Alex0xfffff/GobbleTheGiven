import { useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { Layout } from '@/components/layout';
import { IngredientInput, IngredientInputRef } from '@/components/ingredient-input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { ImageIcon } from 'lucide-react';

export default function Home() {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [generateImages, setGenerateImages] = useState(false);
  const ingredientInputRef = useRef<IngredientInputRef>(null);

  const handleSearch = async (ingredients: string[]) => {
    setIsLoading(true);
    const query = encodeURIComponent(ingredients.join(','));
    setLocation(`/results?ingredients=${query}&images=${generateImages}`);
  };

  const handlePopularClick = (tag: string) => {
    ingredientInputRef.current?.addIngredientExternal(tag);
  };

  return (
    <Layout>
      <div className="flex flex-col items-center gap-8 pb-12">
        {/* Hero Section - Clean Design with Mascot */}
        <section className="w-full max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 items-center py-8 md:py-16">
            {/* Left side - Text */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center md:text-left space-y-6"
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold leading-tight">
                Готовь шедевры{' '}
                <span className="text-primary">из того, что есть</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-lg">
                Умный AI-повар создаёт уникальные рецепты на основе ваших ингредиентов. 
                Никаких походов в магазин — только вкусная еда!
              </p>
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <div className="flex items-center gap-2 text-sm bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1.5 rounded-full">
                  <span>🍳</span> 9 рецептов за раз
                </div>
                <div className="flex items-center gap-2 text-sm bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-3 py-1.5 rounded-full">
                  <span>📊</span> КБЖУ на 100г
                </div>
                <div className="flex items-center gap-2 text-sm bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-3 py-1.5 rounded-full">
                  <span>🤖</span> GPT-4 внутри
                </div>
              </div>
            </motion.div>

            {/* Right side - Mascot */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex justify-center"
            >
              <img 
                src="/mascot.jpg" 
                alt="Маскот ЖриЧеДали - весёлый повар" 
                className="w-full max-w-sm md:max-w-md lg:max-w-lg h-auto drop-shadow-xl"
              />
            </motion.div>
          </div>
        </section>

        {/* Input Section */}
        <section className="w-full max-w-3xl px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="bg-card p-8 rounded-3xl shadow-xl border border-border/50"
          >
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">Что у вас в холодильнике?</h2>
              <p className="text-muted-foreground">Голод не тётка! Введите ингредиенты — AI придумает рецепт</p>
            </div>
            
            <IngredientInput ref={ingredientInputRef} onSearch={handleSearch} isLoading={isLoading} />
            
            <div className="mt-6 flex items-center justify-center gap-3 p-3 bg-muted/50 rounded-xl">
              <ImageIcon className="h-5 w-5 text-muted-foreground" />
              <Label htmlFor="generate-images" className="text-sm font-medium cursor-pointer">
                AI-фото блюд
              </Label>
              <Switch
                id="generate-images"
                checked={generateImages}
                onCheckedChange={setGenerateImages}
                data-testid="switch-generate-images"
              />
              <span className="text-xs text-muted-foreground">
                {generateImages ? '(использует кредиты)' : '(выключено)'}
              </span>
            </div>
            
            <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm text-muted-foreground">
              <span>Популярное:</span>
              {['Курица', 'Паста', 'Картофель', 'Яйца', 'Рис', 'Томаты'].map(tag => (
                <button 
                  key={tag} 
                  onClick={() => handlePopularClick(tag)}
                  className="text-primary font-medium cursor-pointer hover:underline bg-primary/10 px-3 py-1 rounded-full hover:bg-primary/20 transition-colors"
                >
                  + {tag}
                </button>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Features Grid */}
        <section className="grid md:grid-cols-3 gap-8 w-full max-w-6xl px-4 mt-8">
          {[
            { title: 'AI Шеф', desc: 'GPT-4 создаёт уникальные рецепты с КБЖУ специально под ваш набор продуктов.', icon: '🤖' },
            { title: '3 Категории', desc: 'Простые, интересные и экзотические блюда на любой вкус.', icon: '🍳' },
            { title: 'Здоровье', desc: 'Полная информация о калориях, белках, жирах и углеводах.', icon: '🥗' },
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="bg-white dark:bg-card p-6 rounded-2xl shadow-sm border hover:shadow-md transition-shadow"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold mb-2 font-serif">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.desc}</p>
            </motion.div>
          ))}
        </section>
      </div>
    </Layout>
  );
}
