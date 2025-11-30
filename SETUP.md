# Mindloom Setup Guide

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Hugging Face API key
- (Optional) Database for production (MongoDB, PostgreSQL, etc.)
- (Optional) Stripe account for subscription management

## Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Up Environment Variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your API keys:
   - `HF_API_KEY`: Your Hugging Face API key (required)
   - `DATABASE_URL`: Database connection string (optional, uses in-memory storage by default)
   - `JWT_SECRET`: Secret key for JWT tokens (required for production)
   - `STRIPE_SECRET_KEY`: Stripe secret key (optional, for subscription management)
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: Stripe publishable key (optional)

3. **Run Development Server**
   ```bash
   npm run dev
   ```

4. **Open in Browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Database Setup

The application currently uses an in-memory database for demo purposes. For production:

1. **Choose a Database**
   - MongoDB (recommended for flexibility)
   - PostgreSQL (recommended for relational data)
   - SQLite (for simple deployments)

2. **Update Database Functions**
   - Edit `lib/db.ts` to use your database client
   - Implement the database functions (getUser, createUser, updateUser, etc.)
   - Set up proper connection pooling and error handling

3. **Set Up Monthly Usage Reset**
   - Implement a cron job or scheduled task
   - Call `resetMonthlyUsage()` on the first day of each month
   - Or use a database trigger/function

## Stripe Integration

To enable subscription management:

1. **Get Stripe Keys**
   - Sign up at [stripe.com](https://stripe.com)
   - Get your API keys from the dashboard
   - Add them to `.env`

2. **Create Stripe Products**
   - Create a product for "Pro Plan" ($9.99/month)
   - Set up a recurring price
   - Note the price ID

3. **Update Subscription Logic**
   - Edit `app/profile/page.tsx` to use Stripe Checkout
   - Create API route `/api/stripe/create-checkout-session`
   - Create webhook handler `/api/stripe/webhook` for subscription updates
   - Update user plan in database when subscription is active

## Hugging Face API Setup

1. **Get API Key**
   - Sign up at [huggingface.co](https://huggingface.co)
   - Go to Settings > Access Tokens
   - Create a new token with read permissions
   - Add to `.env` as `HF_API_KEY`

2. **Model Access**
   - Some models may require acceptance of terms
   - Visit each model page and accept terms if needed:
     - `agemagician/mlong-t5-tglobal-large`
     - `mistralai/Mistral-7B-Instruct-v0.2`
     - `meta-llama/Llama-2-13b-chat-hf`
     - `openai/whisper-large-v3`
     - `BAAI/bge-large-en-v1.5`

## YouTube Audio Extraction

The YouTube audio extraction requires `youtube-dl` or `yt-dlp`:

1. **Install yt-dlp** (recommended)
   ```bash
   # macOS
   brew install yt-dlp
   
   # Linux
   sudo apt-get install yt-dlp
   
   # Or via pip
   pip install yt-dlp
   ```

2. **Verify Installation**
   ```bash
   yt-dlp --version
   ```

## Production Deployment

1. **Build the Application**
   ```bash
   npm run build
   ```

2. **Set Production Environment Variables**
   - Use a secure secret management system
   - Never commit `.env` files
   - Use environment variables in your hosting platform

3. **Deploy to Vercel/Netlify**
   - Connect your repository
   - Add environment variables in the dashboard
   - Deploy automatically on push

4. **Set Up Database**
   - Use a managed database service (MongoDB Atlas, Supabase, etc.)
   - Update `DATABASE_URL` in production environment

5. **Configure Stripe Webhooks**
   - Add webhook endpoint: `https://yourdomain.com/api/stripe/webhook`
   - Select events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

## Troubleshooting

### Hugging Face API Errors
- Check API key is correct
- Verify model access permissions
- Some models may take time to load on first request
- Check API rate limits

### YouTube Extraction Fails
- Ensure `yt-dlp` is installed and in PATH
- Check YouTube URL is valid
- Some videos may be region-restricted

### Database Issues
- Verify connection string format
- Check database is accessible
- Review connection pooling settings

## Notes

- Free tier limits reset monthly (implement cron job)
- In-memory database resets on server restart
- YouTube audio files are cleaned up after processing
- All API routes check usage limits before processing

