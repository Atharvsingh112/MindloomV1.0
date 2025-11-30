# Mindloom - AI Study Web Application

A production-ready AI-powered study application that helps users summarize content, generate flashcards, quizzes, mind maps, and more using Hugging Face hosted APIs.

## Features

- 📄 Document & Text Summarization
- 🎥 YouTube Video Summarization
- 🃏 Flashcard Generator
- 📝 Quiz/Q&A Generator
- 🗺️ Mind Map Generator
- 📊 Diagram Generator
- ⏱️ Pomodoro Timer
- 🔍 Knowledge Gap Search
- 👤 User Authentication (Supabase)
- 💳 Free & Paid Tier Management
- 📊 Usage Tracking

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS + ShadCN UI
- Zustand (State Management)
- Supabase (Authentication & Database)
- Hugging Face API
- Stripe (Subscription Management - coming soon)

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Up Supabase**
   - Create a Supabase account at [supabase.com](https://supabase.com)
   - Create a new project
   - Follow the setup guide in `SUPABASE_SETUP.md`
   - Run the SQL schema from `supabase/schema.sql` in your Supabase SQL Editor

3. **Set Up Environment Variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your API keys:
   - `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon key
   - `HF_API_KEY`: Your Hugging Face API key

4. **Run Development Server**
   ```bash
   npm run dev
   ```

5. **Open in Browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Environment Variables

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL (required)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anon key (required)
- `HF_API_KEY`: Hugging Face API key (required)
- `STRIPE_SECRET_KEY`: Stripe secret key (optional, for future payment integration)
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: Stripe publishable key (optional)

## Free Tier Limits

- 5 document/text summaries per month
- 3 YouTube summaries per month
- 10 flashcards per month
- 5 mind maps per month
- 5 diagrams per month

## Paid Tier

- Unlimited access to all features
- Set `ispaid = true` in Supabase `users` table (will be automated with payment integration)

## Database Schema

See `supabase/schema.sql` for the complete database schema. The schema includes:
- `users` table (extends Supabase Auth)
- `usage` table (tracks feature usage)
- Row Level Security (RLS) policies
- Database triggers

## Documentation

- `SUPABASE_SETUP.md` - Complete Supabase setup guide
- `SETUP.md` - General setup and deployment guide

## License

MIT
