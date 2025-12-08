# Chix - Setup Instructions

## Prerequisites

- Node.js 18+ installed
- A Supabase account and project
- An OpenAI API key

## Setup Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor in your Supabase dashboard
3. Run the SQL from `supabase-schema.sql` to create the necessary table and policies
4. Copy your project URL and publishable key from Settings > API

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=your_supabase_publishable_key
OPENAI_API_KEY=your_openai_api_key
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- **Content Generation**: Transform raw thoughts into polished content for various platforms
- **Multiple Channels**: Blog, Twitter, LinkedIn, Instagram
- **Tone Selection**: Choose from Neutral, Professional, Casual, Sarcastic, Viral, or Storytelling
- **History**: View and reuse previously generated content
- **Authentication**: Secure user accounts with Supabase Auth

## Usage

1. Type your raw thoughts in the context box
2. Select a channel (Blog, Twitter, LinkedIn, etc.)
3. Choose a tone/vibe
4. Click "Generate Post"
5. If not logged in, you'll be prompted to sign in
6. Your generated content will appear and be saved to your history

