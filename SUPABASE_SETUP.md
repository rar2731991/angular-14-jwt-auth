# Supabase Database Setup Guide

This project uses Supabase as the backend database and authentication provider.

## Prerequisites

1. A Supabase account (sign up at https://supabase.com)
2. Node.js and npm installed

## Setup Instructions

### 1. Create a Supabase Project

1. Go to https://app.supabase.com
2. Click "New Project"
3. Fill in your project details:
   - Name: Choose a project name
   - Database Password: Create a strong password (save this!)
   - Region: Choose the closest region to your users
4. Wait for the project to be created (takes ~2 minutes)

### 2. Get Your API Keys

1. In your Supabase project dashboard, go to **Settings** > **API**
2. You'll need two values:
   - **Project URL**: Found under "Project URL" section
   - **Anon/Public Key**: Found under "Project API keys" section (use the `anon` `public` key)

### 3. Configure Environment Variables

1. Update `src/environments/environment.ts` (for development):
```typescript
export const environment = {
  production: false,
  supabase: {
    url: 'YOUR_SUPABASE_PROJECT_URL',
    key: 'YOUR_SUPABASE_ANON_KEY'
  }
};
```

2. Update `src/environments/environment.prod.ts` (for production):
```typescript
export const environment = {
  production: true,
  supabase: {
    url: 'YOUR_SUPABASE_PROJECT_URL',
    key: 'YOUR_SUPABASE_ANON_KEY'
  }
};
```

**Important**: Never commit real API keys to version control!

### 4. Set Up Database Schema

Run the SQL script in `supabase-schema.sql` in your Supabase SQL Editor:

1. Go to **SQL Editor** in your Supabase dashboard
2. Click "New Query"
3. Copy and paste the contents of `supabase-schema.sql`
4. Click "Run" to execute

### 5. Install Dependencies

```bash
npm install
```

The `@supabase/supabase-js` package is already included in package.json.

### 6. Run the Application

```bash
npm start
```

## Project Structure

- `src/app/_services/supabase.service.ts` - Main Supabase service with auth and database methods
- `src/app/_services/auth.service.ts` - Authentication service that uses Supabase
- `src/environments/environment.ts` - Development environment configuration
- `src/environments/environment.prod.ts` - Production environment configuration

## Available Features

### Authentication
- User registration (email/password)
- User login
- User logout
- Auth state management
- Session handling

### Database Access
- Direct table access via `supabaseService.from('table_name')`
- Real-time subscriptions
- Row Level Security (RLS) policies

### Storage
- File upload and download capabilities
- Access via `supabaseService.storage('bucket_name')`

## Usage Examples

### In Components

```typescript
import { SupabaseService } from './_services/supabase.service';

constructor(private supabaseService: SupabaseService) {}

// Get data from a table
async getData() {
  const { data, error } = await this.supabaseService
    .from('your_table')
    .select('*');

  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Data:', data);
  }
}

// Insert data
async insertData(item: any) {
  const { data, error } = await this.supabaseService
    .from('your_table')
    .insert([item]);

  return { data, error };
}

// Update data
async updateData(id: string, updates: any) {
  const { data, error } = await this.supabaseService
    .from('your_table')
    .update(updates)
    .eq('id', id);

  return { data, error };
}

// Delete data
async deleteData(id: string) {
  const { data, error } = await this.supabaseService
    .from('your_table')
    .delete()
    .eq('id', id);

  return { data, error };
}
```

## Security Considerations

1. **Row Level Security (RLS)**: Enable RLS on all tables to ensure users can only access their own data
2. **API Keys**: Never expose your `service_role` key in the frontend
3. **Environment Files**: Keep environment files with real credentials out of version control
4. **HTTPS**: Always use HTTPS in production

## Troubleshooting

### CORS Issues
- Supabase automatically handles CORS for your domain
- Add your local development URL in Supabase dashboard under **Authentication** > **URL Configuration**

### Authentication Errors
- Check that your API keys are correct
- Verify email confirmation is disabled for development (or check spam folder)
- Check Supabase logs in the dashboard

### Database Errors
- Verify RLS policies allow the operation
- Check table permissions
- Review Supabase logs

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/introduction)
- [Angular with Supabase Guide](https://supabase.com/docs/guides/getting-started/tutorials/with-angular)
