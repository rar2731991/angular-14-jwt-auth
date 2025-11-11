-- Supabase Database Schema for Angular JWT Authentication
-- This schema is optional but recommended for advanced features

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create user_profiles table to store additional user information
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    roles TEXT[] DEFAULT ARRAY['ROLE_USER']::TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create an index on username for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_profiles_username ON public.user_profiles(username);

-- Create an index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles(email);

-- Enable Row Level Security (RLS)
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own profile
CREATE POLICY "Users can view own profile"
    ON public.user_profiles
    FOR SELECT
    USING (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON public.user_profiles
    FOR UPDATE
    USING (auth.uid() = id);

-- Policy: Allow insert during signup (handled by trigger)
CREATE POLICY "Allow profile creation"
    ON public.user_profiles
    FOR INSERT
    WITH CHECK (auth.uid() = id);

-- Function to automatically create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_profiles (id, username, email, roles)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'username', NEW.email),
        NEW.email,
        COALESCE(
            ARRAY(SELECT jsonb_array_elements_text(NEW.raw_user_meta_data->'roles')),
            ARRAY['ROLE_USER']::TEXT[]
        )
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at on profile changes
DROP TRIGGER IF EXISTS on_user_profile_updated ON public.user_profiles;
CREATE TRIGGER on_user_profile_updated
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- Create a function to check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(user_id UUID, required_role TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM public.user_profiles
        WHERE id = user_id
        AND required_role = ANY(roles)
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to add a role to a user (admin only)
CREATE OR REPLACE FUNCTION public.add_user_role(user_id UUID, new_role TEXT)
RETURNS VOID AS $$
BEGIN
    -- Check if the current user is an admin
    IF NOT public.has_role(auth.uid(), 'ROLE_ADMIN') THEN
        RAISE EXCEPTION 'Only admins can add roles';
    END IF;

    -- Add the role if it doesn't already exist
    UPDATE public.user_profiles
    SET roles = array_append(roles, new_role)
    WHERE id = user_id
    AND NOT (new_role = ANY(roles));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to remove a role from a user (admin only)
CREATE OR REPLACE FUNCTION public.remove_user_role(user_id UUID, role_to_remove TEXT)
RETURNS VOID AS $$
BEGIN
    -- Check if the current user is an admin
    IF NOT public.has_role(auth.uid(), 'ROLE_ADMIN') THEN
        RAISE EXCEPTION 'Only admins can remove roles';
    END IF;

    -- Remove the role
    UPDATE public.user_profiles
    SET roles = array_remove(roles, role_to_remove)
    WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Example: Create a content table with RLS based on roles
CREATE TABLE IF NOT EXISTS public.content (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    access_level TEXT NOT NULL CHECK (access_level IN ('public', 'user', 'moderator', 'admin')),
    created_by UUID REFERENCES auth.users(id) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS on content table
ALTER TABLE public.content ENABLE ROW LEVEL SECURITY;

-- Policy: Public content is viewable by everyone
CREATE POLICY "Public content is viewable by everyone"
    ON public.content
    FOR SELECT
    USING (access_level = 'public');

-- Policy: User content is viewable by authenticated users
CREATE POLICY "User content is viewable by authenticated users"
    ON public.content
    FOR SELECT
    USING (
        access_level = 'user'
        AND auth.uid() IS NOT NULL
    );

-- Policy: Moderator content is viewable by moderators and admins
CREATE POLICY "Moderator content is viewable by moderators and admins"
    ON public.content
    FOR SELECT
    USING (
        access_level = 'moderator'
        AND (
            public.has_role(auth.uid(), 'ROLE_MODERATOR')
            OR public.has_role(auth.uid(), 'ROLE_ADMIN')
        )
    );

-- Policy: Admin content is viewable by admins only
CREATE POLICY "Admin content is viewable by admins only"
    ON public.content
    FOR SELECT
    USING (
        access_level = 'admin'
        AND public.has_role(auth.uid(), 'ROLE_ADMIN')
    );

-- Policy: Authenticated users can create content
CREATE POLICY "Authenticated users can create content"
    ON public.content
    FOR INSERT
    WITH CHECK (auth.uid() = created_by);

-- Policy: Users can update their own content
CREATE POLICY "Users can update own content"
    ON public.content
    FOR UPDATE
    USING (auth.uid() = created_by);

-- Policy: Users can delete their own content
CREATE POLICY "Users can delete own content"
    ON public.content
    FOR DELETE
    USING (auth.uid() = created_by);

-- Trigger to update updated_at on content changes
DROP TRIGGER IF EXISTS on_content_updated ON public.content;
CREATE TRIGGER on_content_updated
    BEFORE UPDATE ON public.content
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.user_profiles TO authenticated;
GRANT SELECT ON public.user_profiles TO anon;
GRANT ALL ON public.content TO authenticated;
GRANT SELECT ON public.content TO anon;

-- Insert some sample content (optional)
-- Uncomment the following lines to add sample data

-- INSERT INTO public.content (title, body, access_level, created_by) VALUES
-- ('Public Post', 'This is accessible to everyone', 'public', (SELECT id FROM auth.users LIMIT 1)),
-- ('User Post', 'This is accessible to authenticated users', 'user', (SELECT id FROM auth.users LIMIT 1)),
-- ('Moderator Post', 'This is accessible to moderators and admins', 'moderator', (SELECT id FROM auth.users LIMIT 1)),
-- ('Admin Post', 'This is accessible to admins only', 'admin', (SELECT id FROM auth.users LIMIT 1));

COMMENT ON TABLE public.user_profiles IS 'Stores additional user profile information and roles';
COMMENT ON TABLE public.content IS 'Example content table with role-based access control';
COMMENT ON FUNCTION public.has_role IS 'Checks if a user has a specific role';
COMMENT ON FUNCTION public.add_user_role IS 'Adds a role to a user (admin only)';
COMMENT ON FUNCTION public.remove_user_role IS 'Removes a role from a user (admin only)';
