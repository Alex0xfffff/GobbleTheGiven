
export interface Recipe {
  id: string;
  title: string;
  description: string;
  image: string;
  time: string;
  calories: number;
  ingredients: string[];
  steps: string[];
  tags: string[];
  isAiGenerated?: boolean;
  matchPercentage?: number;
}

export interface UserStats {
  recipesGenerated: number;
  averageRating: number;
  favoriteCuisines: { name: string; count: number; color: string }[];
  weeklyActivity: { day: string; count: number }[];
}

// Mock Database
const MOCK_RECIPES: Recipe[] = [
  {
    id: '1',
    title: 'Паста Карбонара по-домашнему',
    description: 'Классическая итальянская паста с кремовым соусом, хрустящим беконом и пармезаном.',
    image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&q=80&w=800',
    time: '25 мин',
    calories: 650,
    ingredients: ['Спагетти', 'Бекон', 'Яйца', 'Пармезан', 'Черный перец'],
    steps: [
      'Отварите спагетти в подсоленной воде до состояния аль денте.',
      'Обжарьте нарезанный бекон до золотистой корочки.',
      'В миске смешайте яйца и тертый пармезан.',
      'Смешайте горячую пасту с беконом, затем быстро введите яичную смесь, постоянно помешивая, чтобы получился кремовый соус.',
      'Подавайте немедленно, посыпав свежемолотым перцем.'
    ],
    tags: ['Итальянская', 'Ужин', 'Быстро'],
    matchPercentage: 95
  },
  {
    id: '2',
    title: 'Зеленый салат с курицей-гриль',
    description: 'Легкий и питательный салат с авокадо, шпинатом и нежной куриной грудкой.',
    image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?auto=format&fit=crop&q=80&w=800',
    time: '15 мин',
    calories: 320,
    ingredients: ['Куриное филе', 'Шпинат', 'Авокадо', 'Черри', 'Оливковое масло'],
    steps: [
      'Обжарьте куриное филе на гриле или сковороде до готовности.',
      'Нарежьте овощи и авокадо.',
      'Смешайте все ингредиенты в большой миске.',
      'Заправьте оливковым маслом и лимонным соком.'
    ],
    tags: ['Здоровое', 'Обед', 'Без глютена'],
    matchPercentage: 88
  },
  {
    id: '3',
    title: 'Омлет с овощами "Доброе утро"',
    description: 'Пышный омлет с томатами, перцем и сыром для идеального начала дня.',
    image: 'https://images.unsplash.com/photo-1510693206972-df098062cb71?auto=format&fit=crop&q=80&w=800',
    time: '10 мин',
    calories: 280,
    ingredients: ['Яйца', 'Молоко', 'Томаты', 'Болгарский перец', 'Зелень'],
    steps: [
      'Взбейте яйца с молоком и солью.',
      'Нарежьте овощи кубиками и слегка обжарьте.',
      'Залейте овощи яичной смесью и готовьте под крышкой на медленном огне.',
      'Посыпьте свежей зеленью перед подачей.'
    ],
    tags: ['Завтрак', 'Вегетарианское'],
    matchPercentage: 80
  },
  {
    id: '4',
    title: 'Курица Терияки с рисом',
    description: 'Сочная курица в сладковатом соусе терияки с рассыпчатым рисом.',
    image: 'https://images.unsplash.com/photo-1580476262798-bddd9dd90d3e?auto=format&fit=crop&q=80&w=800',
    time: '35 мин',
    calories: 550,
    ingredients: ['Курица', 'Рис', 'Соевый соус', 'Мед', 'Имбирь', 'Чеснок'],
    steps: [
      'Сварите рис.',
      'Приготовьте соус: смешайте соевый соус, мед, тертый имбирь и чеснок.',
      'Обжарьте кусочки курицы, затем добавьте соус и тушите до загустения.',
      'Подавайте курицу на подушке из риса, посыпав кунжутом.'
    ],
    tags: ['Азиатская', 'Ужин'],
    matchPercentage: 92
  }
];

// Mock API Functions
export const searchRecipes = async (ingredients: string[]): Promise<Recipe[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Logic to filter/sort based on ingredients could go here
      // For now, just return shuffled list with some "AI generated" logic
      const shuffled = [...MOCK_RECIPES].sort(() => 0.5 - Math.random());
      
      // Simulate an AI generated recipe based on inputs
      const aiRecipe: Recipe = {
        id: 'ai-' + Date.now(),
        title: `Авторское блюдо из ${ingredients[0] || 'продуктов'}`,
        description: `Уникальный рецепт, созданный специально под ваши ингредиенты: ${ingredients.join(', ')}. Экспериментально и вкусно!`,
        image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&q=80&w=800',
        time: '30 мин',
        calories: 450,
        ingredients: [...ingredients, 'Секретный ингредиент (Любовь)'],
        steps: [
          'Подготовьте все ингредиенты, вымойте и очистите их.',
          `Нарежьте ${ingredients[0] || 'основной продукт'} кубиками.`,
          'Обжарьте на сильном огне до золотистой корочки.',
          'Добавьте специи по вкусу и тушите 15 минут.',
          'Сервируйте красиво на большой тарелке.'
        ],
        tags: ['AI-Exclusive', 'Эксперимент'],
        isAiGenerated: true,
        matchPercentage: 100
      };

      resolve([aiRecipe, ...shuffled]);
    }, 1500); // Simulate network delay
  });
};

export const getRecipeById = async (id: string): Promise<Recipe | undefined> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const recipe = MOCK_RECIPES.find(r => r.id === id) || 
        // Fallback for AI IDs that aren't in the static list (in a real app, we'd store them)
        {
           id: id,
           title: 'Сгенерированный рецепт',
           description: 'Этот рецепт был сгенерирован специально для вас.',
           image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&q=80&w=800',
           time: '30 мин',
           calories: 450,
           ingredients: ['Ингредиент 1', 'Ингредиент 2'],
           steps: ['Шаг 1', 'Шаг 2'],
           tags: ['AI'],
           isAiGenerated: true
        };
      resolve(recipe);
    }, 500);
  });
};

export const getUserStats = async (): Promise<UserStats> => {
  return {
    recipesGenerated: 42,
    averageRating: 4.8,
    favoriteCuisines: [
      { name: 'Итальянская', count: 15, color: '#e76f51' },
      { name: 'Азиатская', count: 10, color: '#2a9d8f' },
      { name: 'Домашняя', count: 8, color: '#f4a261' },
      { name: 'Веган', count: 5, color: '#e9c46a' },
    ],
    weeklyActivity: [
      { day: 'Пн', count: 2 },
      { day: 'Вт', count: 4 },
      { day: 'Ср', count: 1 },
      { day: 'Чт', count: 5 },
      { day: 'Пт', count: 3 },
      { day: 'Сб', count: 8 },
      { day: 'Вс', count: 6 },
    ]
  };
};
