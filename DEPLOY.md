# GitHub and Vercel

Extract the ZIP. Open the Forma folder in VS Code. Use a private repository because the included demo photos require a rights review before publication. Replace with licensed assets before a public commercial launch.

## GitHub

Use GitHub Desktop → File → Add Local Repository → choose Forma → create a repository here if prompted. Verify that package.json, vercel.json, api, backend and frontend are at the repository root. Commit the files and choose Publish repository with Keep this code private selected.

Alternatively install Git and GitHub CLI. Open PowerShell in Forma and run ./Publish-GitHub.ps1 once. It uses your GitHub sign-in to create a new private forma-fullstack repository and pushes the initial commit. It stops if a remote already exists. The script does not deploy the website.

## Vercel

1. Create a dedicated MongoDB Atlas database user with read/write access only to the new forma database. Configure Atlas network access for your deployment egress. Use your own credentials and authorize only necessary sources. Do not commit credentials.
2. Open https://vercel.com/new and import the GitHub repository. Choose Other, root directory ./ and use the settings from vercel.json. Keep the project root above both frontend and backend.
3. Before deploying, enter server-only environment variables in Vercel. MONGO_URI is the Atlas connection string with /forma before the question mark. URL-encode password special characters. JWT_SECRET is a fresh random string. Generate locally using the command below. ADMIN_EMAIL and ADMIN_PASSWORD are optional for the first admin. Use a new password with at least 16 characters and set both before first use. Keep DEMO unset. Never prefix private variables with VITE_. Use a separate test database if enabling preview deployments.
4. Deploy. Open /health and check storage equals mongodb. Open /api/products and check the catalog. Verify sign-in, cart and ordering using test data. Changes to environment variables require redeployment.
5. Future commits can be pushed with GitHub Desktop. For local testing use the README instructions. Local JSON data is not uploaded.

    node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

The React build uses frontend/dist. Vercel forwards API routes to api/handler.js, which loads the Express app. MongoDB Atlas is required on Vercel. Local JSON mode is disabled for cloud requests. The first initialization seeds products. The initial admin password is used only when creating the account.
