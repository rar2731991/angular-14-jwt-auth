// Example environment configuration file
// Copy this file to environment.ts and environment.prod.ts
// and replace the placeholder values with your actual Supabase credentials

export const environment = {
  production: false, // Set to true in environment.prod.ts
  supabase: {
    url: 'https://your-project-id.supabase.co',
    key: 'your-anon-public-key-here'
  }
};

// How to get your Supabase credentials:
// 1. Go to https://app.supabase.com
// 2. Select your project
// 3. Go to Settings > API
// 4. Copy the "Project URL" for the 'url' field
// 5. Copy the "anon public" key for the 'key' field
