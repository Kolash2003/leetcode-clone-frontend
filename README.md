# LeetCode Next.js Frontend

This repository contains the Next.js frontend client for the LeetCode clone. It talks to the consolidated backend monolith (see the `backend/` folder) at `/api/v1`.

## What It Does

- **Home / Landing Page**: Onboarding and navigation to problem listings.
- **Problem Catalog**: Browsing coding problems categorized by title, difficulty, and search query.
- **Interactive Workspace**: Write solutions using the Monaco Editor (Python).
- **Run Solution**: Test solutions on the fly without saving the submission to history. Shows execution times and memory usages.
- **Submit Solution**: Execute the submission against all test cases, display results with run stats, and persist in your profile.
- **User Profile Dashboard**: View registration details, list of solved problems, and submission history (displaying language, status, execution time, and memory).
- **Problem Creator**: Admin workspace to create and configure new problems.

## Tech Stack

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS & shadcn/ui components
- Monaco Editor
- Axios

## Getting Started

### Prerequisites

- Node.js 18+
- The backend monolith running on port `4000` (see `../backend`)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. (Optional) Create a `.env` file in the root directory:
   ```env
   API_GATEWAY_URL=http://localhost:4000/api/v1
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

## Backend URL configuration

The frontend reads the backend base URL from a single environment variable:

- `API_GATEWAY_URL` — defaults to `http://localhost:4000/api/v1`

This is used by the server actions (`modules/auth/actions`, `modules/problems/actions`) and the API route handlers (`app/api/*`).

## Authentication

- Sign-up and Login are powered by the backend's `/auth/register` and `/auth/login` endpoints.
- On successful login, the JWT is stored in an HTTP cookie (`token`) and attached as a `Bearer` token to protected API calls.

> Note: the frontend ships with a "mock admin" auto-onboarding helper (see `modules/auth/actions/onBoardUser`) that creates `admin@leetcode.com` / `password123` for local demo purposes. Remove or change this before going to production.
