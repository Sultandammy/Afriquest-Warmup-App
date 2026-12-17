# AfriQuest AI – To-Do List Web App

A simple to-do list web app with personal accounts, built by Team AfriQuest AI for the ATF AI Challenge warm-up exercise.

Live App: https://afriquest-warmup-app.vercel.app/

GitHub Repository: https://github.com/Sultandammy/Afriquest-Warmup-App

## Test Account
Use this account to explore the app without signing up. It already contains several lists with a mix of completed and pending tasks.

* **Email:** afriquestwarmup@gmail.com
* **Password:** @Afriquest123

You can also create your own account using the sign-up page. Email confirmation is disabled for evaluation, so new accounts work immediately.

### What was built
* Sign up, log in and log out.
* User sessions persist after page refresh.
* Signed-out visitors are redirected to the login page.
* Clear error messages for incorrect credentials, duplicate accounts and empty fields.
* Create, rename and delete lists, with confirmation before deletion.
* Add, edit, complete, uncomplete and delete tasks.
* Completed tasks are greyed out and crossed through.
* Displays completed and pending task counts on lists and the dashboard.
* Each user can only access their own lists and tasks.
* Data is stored in the database and accessible across devices.
* Responsive interface for mobile phones and laptops.

### Stack and hosting
| Part	            | Technology|
| ---               | ---       |
| App               | Next.js 16 (App Router), React, TypeScript|
| Styling	          | Plain CSS (src/app/globals.css)|
| Authentication  	| Supabase Auth|
| Database	        | Supabase PostgreSQL with Row Level Security|
| Hosting           |	Vercel|

The Next.js project is located in the afriquest-warmup-app/ directory.
* **Server actions:** src/app/api/actions/ handles lists and items
* **Authentication:** src/lib/auth/handles sign-up, login and logout
* **Route protection:** src/proxy.ts redirects signed-out visitors to /login

### Running Locally

##### Requirements
* Node.js 20 or newer
* npm
* Git
* A Supabase account

#### 1. Clone the repository
git clone https://github.com/Sultandammy/Afriquest-Warmup-App.git

#### 2. Navigate to the application directory
cd Afriquest-Warmup-App/afriquest-warmup-app

#### 3. Install dependencies
npm install

#### 4. Set up the database
Create a Supabase project and open its SQL Editor. Copy the contents of supabase/schema.sql and run the SQL script to create the lists and items tables, security policies and counts view.

#### 5. Configure authentication
In your Supabase dashboard, go to: Authentication → Providers → Email
Turn off Confirm email to allow users to sign up without email confirmation.

#### 6. Configure environment variables
Copy .env.example to .env.local and add your Supabase project credentials.
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key

You can find these values under: Supabase → Project Settings → API

#### 7. Start the development server
npm run dev
Open http://localhost:3000 in your browser.

#### Security
* Passwords are handled by Supabase Auth and are not stored in plain text.
* Row Level Security (RLS) is enabled on the lists and items tables.
* Database policies restrict users to accessing and modifying only their own records.
* Every server action checks the authenticated user before accessing or modifying data.
* Only the public Supabase URL and publishable key are used by the application.
* Secret keys, such as the Supabase service_role key, are not included in the repository.
* Environment variables containing actual credentials are stored in .env.local and Vercel, not committed to GitHub.

#### Known issues and limitations
* Password reset and email confirmation are not implemented because no email provider is configured.
* Tasks currently support names only; due dates, descriptions and drag-and-drop reordering are not available.
* The Supabase database uses the free plan and may pause after an extended period of inactivity.
* Lists and tasks are not paginated, so performance may decrease with very large amounts of data.

#### Team AfriQuest AI
| Member	                     | Role      |
| ---                          | ---       |
| Damilola Amusan (Team Lead)  | Project setup, Supabase and Vercel configuration, integration and deployment|
| Elizabeth Awe	               | Database design and list/task server logic|
| Uti Wisdom  	               | Authentication – Sign-up, login, logout and route protection|
| Raphael Ekang	               | Interface design – Login, sign-up and dashboard styling|
| Kolo Zachariah               | Testing and documentation|

#### Licence
This project is licensed under the Apache License 2.0. See the LICENSE file for details.
