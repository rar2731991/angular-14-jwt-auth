# Supabase Integration Setup Guide

This Angular application has been integrated with Supabase for authentication and database management.

## Prerequisites

1. A Supabase account (sign up at https://supabase.com)
2. Node.js and npm installed

## Setup Instructions

### 1. Create a Supabase Project

1. Go to https://supabase.com and sign in
2. Click "New Project"
3. Fill in your project details:
   - Project name
   - Database password (save this securely)
   - Region (choose closest to your users)
4. Wait for the project to be created (takes ~2 minutes)

### 2. Get Your Supabase Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://xxxxxxxxxxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)

### 3. Configure Environment Variables

Update the following files with your Supabase credentials:

**src/environments/environment.ts** (for development):
```typescript
export const environment = {
  production: false,
  supabase: {
    url: 'YOUR_SUPABASE_URL',
    anonKey: 'YOUR_SUPABASE_ANON_KEY'
  }
};
```

**src/environments/environment.prod.ts** (for production):
```typescript
export const environment = {
  production: true,
  supabase: {
    url: 'YOUR_SUPABASE_URL',
    anonKey: 'YOUR_SUPABASE_ANON_KEY'
  }
};
```

### 4. Set Up Database Schema (Optional)

If you want to store additional user profile data or implement role-based access control with database tables, you can run the SQL schema provided in `supabase-schema.sql`.

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `supabase-schema.sql`
4. Click "Run" to execute the SQL

### 5. Configure Authentication Settings

1. In your Supabase dashboard, go to **Authentication** → **Settings**
2. Configure the following:
   - **Site URL**: Your application URL (e.g., `http://localhost:4200` for development)
   - **Redirect URLs**: Add your application URLs
   - Enable **Email** provider under **Providers** section

### 6. Install Dependencies

```bash
npm install
```

### 7. Run the Application

```bash
npm start
```

The application will be available at `http://localhost:4200`

## Features Implemented

### Authentication
- **Sign Up**: Users can register with email and password
- **Sign In**: Users can log in with their credentials
- **Sign Out**: Users can log out
- **Session Management**: Automatic session handling with Supabase

### User Roles
User roles are stored in the user metadata:
- `ROLE_USER` - Default role for all registered users
- `ROLE_MODERATOR` - Moderator access
- `ROLE_ADMIN` - Administrator access

### Protected Routes
- **Public Content**: Accessible to everyone
- **User Board**: Requires authentication
- **Moderator Board**: Requires ROLE_MODERATOR or ROLE_ADMIN
- **Admin Board**: Requires ROLE_ADMIN

## How It Works

### Authentication Flow
1. User registers/logs in through the Angular app
2. Supabase handles authentication and returns a JWT token
3. The token is automatically included in HTTP requests via the HTTP interceptor
4. User session is stored in browser session storage
5. Auth state changes are monitored and session is updated automatically

### Services Overview

- **SupabaseService**: Initializes and manages the Supabase client
- **AuthService**: Handles authentication operations (login, register, logout)
- **StorageService**: Manages user session storage and auth state
- **UserService**: Handles role-based content access
- **HttpRequestInterceptor**: Adds JWT tokens to HTTP requests

## Customization

### Adding Custom User Metadata
When registering a user, you can add custom metadata:

```typescript
this.supabaseService.auth.signUp({
  email: email,
  password: password,
  options: {
    data: {
      username: username,
      roles: ['ROLE_USER'],
      // Add more custom fields here
      firstName: 'John',
      lastName: 'Doe'
    }
  }
})
```

### Implementing Row Level Security (RLS)
For database tables, you can implement RLS policies in Supabase to control access based on user roles. See `supabase-schema.sql` for examples.

## Troubleshooting

### Build Errors
If you encounter TypeScript errors related to `@types/node`, the project is configured with `skipLibCheck: true` in `tsconfig.json` to handle compatibility issues.

### Authentication Issues
- Verify your Supabase URL and anon key are correct
- Check that email authentication is enabled in Supabase dashboard
- Ensure your Site URL and Redirect URLs are configured correctly

### CORS Issues
If you encounter CORS errors:
1. Go to Supabase dashboard → **Authentication** → **Settings**
2. Add your application URL to the allowed redirect URLs

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Angular Documentation](https://angular.io/docs)

## Support

For issues related to:
- **Supabase**: Visit https://supabase.com/docs or https://github.com/supabase/supabase
- **Angular**: Visit https://angular.io/docs
