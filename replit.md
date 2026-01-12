# ЖриЧёДали - AI Recipe Generator

## Overview
AI-powered recipe generator that creates 9 unique recipes (3 per category: Simple, Interesting, Exotic) based on user's ingredients. Features detailed cooking instructions, optional AI-generated food images, complete nutritional info (КБЖУ per 100g), rating system, and user authentication with per-user statistics.

## Recent Changes (January 2026)
- Added user authentication with registration/login/logout
- Implemented password hashing with bcrypt
- Added AI image generation toggle (saves credits when off)
- Per-user statistics tracking for recipes and ratings
- Session management with express-session

## User Preferences
- Language: Russian (UI and content)
- Design: Clean, modern with shadcn/ui components

## Project Architecture

### Frontend (React + Vite)
- `/client/src/pages/` - Main pages (Home, Results, RecipeDetails, Stats)
- `/client/src/components/` - Reusable components (Layout, RecipeCard, AuthModal)
- `/client/src/contexts/` - React contexts (AuthContext for user state)
- `/client/src/lib/` - API utilities and helpers

### Backend (Express)
- `/server/routes.ts` - API endpoints for auth, recipes, ratings, stats
- `/server/storage.ts` - Database operations with Drizzle ORM
- `/server/replit_integrations/` - AI image generation integration

### Shared
- `/shared/schema.ts` - Drizzle schema (users, recipes, ratings, userStats)

## Key Features
1. Recipe generation with GPT-4 (9 recipes: 3 Simple, 3 Interesting, 3 Exotic)
2. Optional AI image generation (gpt-image-1 model)
3. Nutritional info (calories, protein, fat, carbs per 100g)
4. User authentication with secure password hashing
5. Per-user statistics dashboard
6. Recipe rating with feedback

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Required in production for secure sessions
- `AI_INTEGRATIONS_OPENAI_API_KEY` - OpenAI API key (managed by Replit)
