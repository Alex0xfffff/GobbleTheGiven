import { useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { Layout } from '@/components/layout';
import { IngredientInput, IngredientInputRef } from '@/components/ingredient-input';
import { motion } from 'framer-motion';
import heroImage from '@assets/generated_images/fresh_culinary_ingredients_on_wooden_table_top_down_view.png';

export default function Home() {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const ingredientInputRef = useRef<IngredientInputRef>(null);

  const handleSearch = async (ingredients: string[]) => {
    setIsLoading(true);
    const query = encodeURIComponent(ingredients.join(','));
    setLocation(`/results?ingredients=${query}`);
  };

  const handlePopularClick = (tag: string) => {
    ingredientInputRef.current?.addIngredientExternal(tag);
  };

  return (
    <Layout>
      <div className="flex flex-col items-center gap-12 pb-12">
        {/* Hero Section with Mascot */}
        <section className="w-full relative rounded-3xl overflow-hidden min-h-[500px] flex items-center justify-center text-center shadow-2xl">
          <div className="absolute inset-0 z-0">
            <img 
              src={heroImage} 
              alt="Ingredients" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/30" />
            <div className="absolute inset-0 backdrop-blur-[2px]" />
          </div>

          {/* Large Mascot on the right side of hero */}
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="absolute right-4 md:right-12 bottom-4 md:bottom-8 w-48 md:w-72 lg:w-80 z-10 hidden md:block"
          >
            <img 
              src="/mascot.jpg" 
              alt="Маскот ЖриЧеДали" 
              className="w-full h-auto drop-shadow-2xl"
            />
          </motion.div>

          <div className="relative z-10 max-w-3xl px-4 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-5xl md:text-7xl font-serif font-bold text-white mb-4 leading-tight">
                Готовь шедевры <br/>
                <span className="text-primary bg-white/10 px-4 rounded-xl backdrop-blur-sm inline-block mt-2 border border-white/10">
                  из того, что есть
                </span>
              </h1>
              <p className="text-xl text-gray-200 max-w-2xl mx-auto font-light">
                Умный AI-повар создаёт уникальные рецепты на основе ваших ингредиентов. 
                Никаких походов в магазин — только вкусная еда.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Input Section */}
        <section className="w-full max-w-3xl -mt-24 relative z-20 px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="bg-card p-8 rounded-3xl shadow-xl border border-border/50 backdrop-blur-xl bg-card/95"
          >
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">Что у вас в холодильнике?</h2>
              <p className="text-muted-foreground">Голод не тётка! Введите ингредиенты — AI придумает рецепт</p>
            </div>
            
            <IngredientInput ref={ingredientInputRef} onSearch={handleSearch} isLoading={isLoading} />
            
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
              transition={{ delay: i * 0.2 }}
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
