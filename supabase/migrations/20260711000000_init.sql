-- Create medications table
CREATE TABLE IF NOT EXISTS public.medications (
    id bigint primary key generated always as identity,
    user_id uuid references auth.users(id) on delete cascade not null,
    name text not null,
    dosage text not null,
    time text not null,
    status text not null default 'Pending',
    date date not null default current_date,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create health_records table
CREATE TABLE IF NOT EXISTS public.health_records (
    id bigint primary key generated always as identity,
    user_id uuid references auth.users(id) on delete cascade not null,
    bp text not null,
    sugar text not null,
    hr text not null,
    date text not null,
    time text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS (Row Level Security)
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_records ENABLE ROW LEVEL SECURITY;

-- Create policies so users can only access their own data
CREATE POLICY "Users can insert their own medications" ON public.medications
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own medications" ON public.medications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own medications" ON public.medications
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own medications" ON public.medications
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own health records" ON public.health_records
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own health records" ON public.health_records
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own health records" ON public.health_records
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own health records" ON public.health_records
    FOR DELETE USING (auth.uid() = user_id);
