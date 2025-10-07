# Deploying to Namecheap Shared Hosting

This guide explains how to deploy your Next.js application to Namecheap shared hosting with cPanel.

## Prerequisites

1. A Namecheap hosting account with cPanel access
2. Node.js application support enabled on your hosting plan
3. Your domain configured in cPanel

## Deployment Steps

### 1. Build Your Application

First, build your Next.js application locally:

```bash
npm run build
```

This creates an optimized production build in the `.next` directory.

### 2. Upload Files to Namecheap

Upload the following files and directories to your Namecheap hosting account via cPanel File Manager or FTP:

- `.next/` directory (created after build)
- `server.js` (provided in this repository)
- `package.json`
- `public/` directory
- Any environment files (`.env.production` if you have one)

Important: Do NOT upload the `node_modules` directory. You'll install dependencies on the server.

### 3. Set Up Node.js Application in cPanel

1. Log in to your cPanel
2. Navigate to the "Setup Node.js App" section
3. Click "Create Application"
4. Fill in the form:
   - **Node.js version**: Select the latest stable version available
   - **Application mode**: Production
   - **Application root**: `/home/yourusername/public_html` (or your desired directory)
   - **Application URL**: Your domain or subdomain
   - **Application startup file**: `server.js`
5. Click "Create"

### 4. Install Dependencies

After creating the application:

1. In the Node.js app interface, you'll see a terminal option
2. Open the terminal and run:
   ```bash
   npm install --production
   ```

### 5. Start the Application

1. In the Node.js app interface, click "Restart App" to start your application
2. The application should now be accessible at your domain

## Environment Variables

If you're using environment variables (which you likely are with Supabase):

1. In cPanel, go to the Node.js application settings
2. Add your environment variables in the "Environment Variables" section:
   - `NEXT_PUBLIC_SUPABASE_URL` = Your Supabase URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = Your Supabase anonymous key
   - `NODE_ENV` = production
   - `PORT` = (leave empty to use default or specify if needed)

## Troubleshooting

### Common Issues

1. **Application won't start**: Check the error logs in cPanel's Node.js app interface
2. **503 Service Unavailable**: Ensure all dependencies are installed and the PORT is correctly configured
3. **Blank page**: Check that environment variables are properly set

### Checking Logs

You can view application logs in the cPanel Node.js application interface to debug any issues.

## Updating Your Application

To update your application:

1. Build your app locally: `npm run build`
2. Upload the new `.next` directory and any changed files
3. Restart the application in cPanel

## Notes

- Namecheap shared hosting has resource limitations compared to dedicated Node.js hosting
- Make sure your application doesn't exceed memory or CPU limits
- Consider using a CDN for static assets to improve performance