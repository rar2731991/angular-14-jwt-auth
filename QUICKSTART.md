# 🚀 Quick Start Guide

Get up and running with Supabase authentication in 5 minutes!

## Step 1: Install Dependencies (30 seconds)

```bash
npm install
```

## Step 2: Create Supabase Project (2 minutes)

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click **"New Project"**
3. Fill in:
   - **Name**: `angular-jwt-auth` (or any name)
   - **Database Password**: Create a strong password
   - **Region**: Choose closest to you
4. Click **"Create new project"** and wait ~2 minutes

## Step 3: Get Your Credentials (30 seconds)

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy these two values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon public** key (long string starting with `eyJ...`)

## Step 4: Configure Your App (1 minute)

Open `src/environments/environment.ts` and replace:

```typescript
export const environment = {
  production: false,
  supabase: {
    url: 'YOUR_SUPABASE_URL',        // ← Paste your Project URL here
    anonKey: 'YOUR_SUPABASE_ANON_KEY' // ← Paste your anon key here
  }
};
```

## Step 5: Enable Email Authentication (30 seconds)

1. In Supabase dashboard, go to **Authentication** → **Providers**
2. Make sure **Email** is enabled (it should be by default)
3. Go to **Authentication** → **URL Configuration**
4. Set **Site URL** to: `http://localhost:4200`

## Step 6: Run Your App (30 seconds)

```bash
npm start
```

Open your browser to: **http://localhost:4200**

## 🎉 You're Done!

### Try It Out:

1. **Register**: Click "Sign Up" and create an account
2. **Login**: Use your credentials to log in
3. **Explore**: Check out the User, Moderator, and Admin boards

### What's Next?

- 📖 Read the full setup guide: [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
- 🗄️ Set up database tables: [supabase-schema.sql](./supabase-schema.sql)
- 📋 Review integration details: [INTEGRATION_SUMMARY.md](./INTEGRATION_SUMMARY.md)

## 🐛 Troubleshooting

### Can't log in?
- Make sure you copied the correct URL and anon key
- Check that Email authentication is enabled in Supabase

### Build errors?
- Run `npm install` again
- Make sure you're using Node.js 14 or higher

### Need help?
- Check [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for detailed instructions
- Visit [Supabase Docs](https://supabase.com/docs)

---

**Note**: For production deployment, update `src/environments/environment.prod.ts` with your production Supabase credentials.
