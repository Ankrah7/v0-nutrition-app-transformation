# VitaVege Health & Nutrition App - Setup Guide

## Current Status
✅ Database: All tables created and configured with Row Level Security
✅ Authentication: Configured with email/password and Google OAuth
✅ Environment Variables: All required variables are set in Vercel

## Issues to Fix

### 1. Server Component Render Error (After Signup)
**Problem**: The signup page is trying to fetch data on the server side which requires async operations.
**Solution**: Ensure signup page properly handles async server functions.

### 2. PKCE Code Verifier Error (After Email Confirmation)
**Problem**: PKCE code verifier not stored in cookies between signup and confirmation flow.
**Solution**: Configure Supabase SSR client to use cookies for storing PKCE verifier.

### 3. Meal Planner Requires Login After Signup
**Problem**: User authentication session not persisting after email confirmation redirect.
**Solution**: Fix session refresh in confirmation flow and ensure middleware updates session.

## Required Environment Variables (Already Set)
These should be in your Vercel project settings:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
- SUPABASE_SERVICE_ROLE_KEY
- SUPABASE_JWT_SECRET

## Database Tables (All Created)
- user_profiles: Stores usernames for authenticated users
- user_preferences: Stores meal planner preferences and health goals
- recipes: 16 sample recipes across breakfast, lunch, dinner, snacks
- saved_meal_plans: User-specific meal plans
- meal_plan_recipes: Junction table linking recipes to meal plan slots
- menu_items: Vitavege Kitchen menu with 10 items

## Testing Checklist
- [ ] Signup with email/password
- [ ] Confirm email
- [ ] Access meal planner without re-login
- [ ] Save meal plan
- [ ] View saved meal plans in account settings
- [ ] Signup with Google OAuth
- [ ] Update preferences in account settings
```

```tsx file="" isHidden
