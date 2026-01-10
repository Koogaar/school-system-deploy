# Deployment Guide for EduHub System

This guide will help you deploy your school management system to the web using free services.

## Overview
1. **Database**: MySQL on **db4free.net** or **FreeSQLDatabase**
2. **Backend**: Node.js API on **Render.com**
3. **Frontend**: React App on **InfinityFree** (eduhubso.great-site.net)

---

## Step 1: Set up Free MySQL Database

Since InfinityFree's databases are hard to access externally, use a dedicated free database provider.

1. Go to [db4free.net](https://db4free.net/signup.php) or [FreeSQLDatabase.com](https://www.freesqldatabase.com/).
2. Sign up and create a new database.
3. Note down the following details:
   - **Host** (e.g., `db4free.net`)
   - **Database Name**
   - **Username**
   - **Password**
   - **Port** (usually `3306`)

4. **Import your schema**:
   - Use a tool like **phpMyAdmin** (provided by the host) or **DBeaver** on your computer.
   - Connect to the new database.
   - Run the SQL from `server/db/schema.sql` to create your tables.

---

## Step 2: Deploy Backend to Render.com

1. Push your code to **GitHub** (if you haven't already).
2. Create an account on [Render.com](https://render.com/).
3. Click **New +** -> **Web Service**.
4. Connect your GitHub repository.
5. Choose the `server` directory as the **Root Directory**.
   - **Name**: `eduhub-server` (or similar)
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
6. Scroll down to **Environment Variables** and add:
   - `DATABASE_URL`: `mysql://username:password@host:port/database_name` (Fill with details from Step 1)
   - `JWT_SECRET`: `some_secure_random_string`
   - `NODE_ENV`: `production`
7. Click **Create Web Service**.
8. Wait for deployment to finish. **Copy the URL** (e.g., `https://eduhub-server.onrender.com`).

---

## Step 3: Configure and Build Frontend

1. Open `client/.env.production` in your code editor.
2. Update the `VITE_API_URL` with your **Render Backend URL** from Step 2.
   ```
   VITE_API_URL=https://your-app-name.onrender.com
   ```
3. Open a terminal in the `client` folder.
4. Run the build command:
   ```bash
   npm run build
   ```
5. This will create a `dist` folder in your `client` directory containing the production files.

---

## Step 4: Deploy Frontend to InfinityFree

1. Log in to the [InfinityFree Client Area](https://app.infinityfree.net/).
2. Manage your account for `eduhubso.great-site.net`.
3. Open the **File Manager**.
4. Navigate to the `htdocs` folder.
5. **Delete** the existing default files (like `index2.html` or `default.php`).
6. **Upload** the contents of your local `client/dist` folder to `htdocs`.
   - Ensure `index.html` is directly inside `htdocs`.
   - Ensure the `.htaccess` file (which we created) is also uploaded.
   - Upload the `assets` folder.

## Verification

1. Visit `https://eduhubso.great-site.net/`.
2. The app should load.
3. Try logging in. If it works, your frontend is successfully talking to the Render backend, which is talking to the remote database.

### Troubleshooting
- **Blank Page**: Check the browser console (F12) for errors.
- **Login Fail**: Check specific network requests in the "Network" tab of browser dev tools. Ensure they are going to your Render URL, not localhost.
