import { useState, useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { X, Plus, Search, Sparkles, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { Howl } from 'howler';

const popSound = new Howl({
  src: ['https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'],
  volume: 0.3,
});

interface IngredientInputProps {
  initialIngredients?: string[];
  onSearch: (ingredients: string[]) => void;
  isLoading?: boolean;
  onIngredientsChange?: (ingredients: string[]) => void;
}

export interface IngredientInputRef {
  addIngredientExternal: (ingredient: string) => void;
}

export const IngredientInput = forwardRef<IngredientInputRef, IngredientInputProps>(
  ({ initialIngredients = [], onSearch, isLoading, onIngredientsChange }, ref) => {
  const [inputValue, setInputValue] = useState('');
  const [ingredients, setIngredients] = useState<string[]>(initialIngredients);
  const inputRef = useRef<HTMLInputElement>(null);

  const addIngredientInternal = (ingredient: string) => {
    if (ingredient.trim() && !ingredients.includes(ingredient.trim())) {
      const newIngredients = [...ingredients, ingredient.trim()];
      setIngredients(newIngredients);
      popSound.play();
      onIngredientsChange?.(newIngredients);
      return true;
    }
    return false;
  };

  const addIngredient = () => {
    if (addIngredientInternal(inputValue)) {
      setInputValue('');
      inputRef.current?.focus();
    }
  };

  useImperativeHandle(ref, () => ({
    addIngredientExternal: (ingredient: string) => {
      addIngredientInternal(ingredient);
    }
  }));

  const removeIngredient = (ingredient: string) => {
    const newIngredients = ingredients.filter((i) => i !== ingredient);
    setIngredients(newIngredients);
    onIngredientsChange?.(newIngredients);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addIngredient();
    }
  };

  const handleSearch = () => {
    if (ingredients.length > 0) {
      onSearch(ingredients);
    }
  };

  const suggestions = ['Курица', 'Рис', 'Томаты', 'Лук', 'Яйца', 'Картофель', 'Сыр', 'Молоко'].filter(
    s => s.toLowerCase().includes(inputValue.toLowerCase()) && !ingredients.includes(s) && inputValue.length > 0
  );

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="relative">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Введите ингредиент (напр. Курица)"
              className="pl-10 h-14 text-lg shadow-sm border-primary/20 focus-visible:ring-primary/30 transition-all"
              data-testid="input-ingredient"
            />
          </div>
          <Button 
            onClick={addIngredient} 
            size="lg" 
            className="h-14 px-6 aspect-square sm:aspect-auto"
            variant="secondary"
            disabled={!inputValue.trim()}
          >
            <Plus className="h-6 w-6 sm:mr-2" />
            <span className="hidden sm:inline">Добавить</span>
          </Button>
        </div>

        <AnimatePresence>
          {suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full left-0 right-0 mt-2 bg-popover border rounded-lg shadow-lg z-10 overflow-hidden"
            >
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  className="w-full text-left px-4 py-2 hover:bg-muted transition-colors flex items-center gap-2"
                  onClick={() => {
                    addIngredientInternal(suggestion);
                    setInputValue('');
                    inputRef.current?.focus();
                  }}
                >
                  <Plus className="h-3 w-3 text-muted-foreground" />
                  {suggestion}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="min-h-[60px] p-4 bg-muted/30 rounded-xl border border-dashed border-muted-foreground/20 flex flex-wrap gap-2 transition-all">
        <AnimatePresence mode="popLayout">
          {ingredients.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full text-center text-muted-foreground py-2 text-sm italic"
            >
              Добавьте ингредиенты, чтобы начать магию...
            </motion.div>
          )}
          {ingredients.map((ing) => (
            <motion.div
              key={ing}
              layout
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
              <Badge 
                variant="outline" 
                className="pl-3 pr-1 py-1.5 text-base bg-background border-primary/20 hover:border-primary transition-colors gap-2"
              >
                {ing}
                <button
                  onClick={() => removeIngredient(ing)}
                  className="hover:bg-destructive/10 hover:text-destructive rounded-full p-0.5 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <Button 
        onClick={handleSearch} 
        size="lg" 
        className="w-full h-16 text-xl font-serif shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all hover:-translate-y-1"
        disabled={ingredients.length === 0 || isLoading}
        data-testid="button-generate"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-6 w-6 animate-spin" />
            Колдуем...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-6 w-6" />
            Приготовить что-нибудь вкусное!
          </>
        )}
      </Button>
    </div>
  );
});

IngredientInput.displayName = 'IngredientInput';
