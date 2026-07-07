# LeetCode Next.js Frontend

This repository contains the Next.js frontend client for the LeetCode clone. It communicates with the backend microservices architecture via the Nginx Reverse Proxy Gateway.

## What It Does

- **Home / Landing Page**: Onboarding and navigation to problem listings.
- **Problem Catalog**: Browsing coding problems categorized by title, difficulty, and search query.
- **Interactive Workspace**: Write solutions using the Monaco Editor (supports Python and C++).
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
- Axios (configured with interceptors to automatically pass custom JWT headers)

## Getting Started

### Prerequisites

- Node.js 18+
- Backend microservices running (along with Nginx gateway on port `4000`)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the root directory:
   ```env
   NEXT_PUBLIC_GATEWAY_URL=http://localhost:4000/api/v1
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

## Custom Authentication Integration

The frontend has been updated to remove external Clerk authentication and internal PostgreSQL/Prisma connections. Instead:
- Sign-up and Login are powered by endpoints in `AuthService` via Nginx.
- On successful login, the received custom JWT is saved in the browser's `localStorage` (`token`).
- Axios calls include authorization headers using the stored token for all protected API operations.
