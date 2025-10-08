# Pyszne.pl Order Calculator

A web application for calculating the total cost of Pyszne.pl orders for individuals and groups.

## Features

- **Individual Calculator**: Calculate your personal cost for your part of the order
- **Group Calculator**: Calculate individual costs for each person in a group order with detailed breakdown
- **Per-person Pyszne Pay discount**: 25 PLN discount applied individually to each person who has it
- **Dynamic product management**: Add and remove products dynamically
- **Cost sharing**: Automatic division of delivery and service fees among all people
- **Input validation**: Non-negative price validation and error handling
- **Responsive design**: Works on all devices
- **English interface**: Complete English localization

## Formulas

### Individual Cost
```
Individual Cost = (person's_products_price - optional_pyszne_pay_discount) + (delivery_fee + service_fee) / amount_of_people
```

### Group Total Cost
```
Total Cost = (all_products_prices - optional_pyszne_pay_discount * amount_of_people_with_activated_pyszne_pay) + (delivery_fee + service_fee)
```

## Technologies

- **Astro** - Web framework
- **React** - UI library
- **TypeScript** - Typed JavaScript
- **Tailwind CSS** - CSS framework
- **shadcn/ui** - UI components
- **Lucide React** - Icons

## Installation and Setup

1. Clone the repository:
```bash
git clone https://github.com/Guliveer/pyszne-calculator.git
cd pyszne-calculator
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and go to `http://localhost:4321`

## Usage

### Individual Calculator
1. **Add your products**: Enter names and prices of products you ordered
2. **Configure settings**:
   - Check "Pyszne Pay" if you applied your discount to order
   - Enter delivery fee
   - Enter service fee
   - Specify total number of people in the order
3. **View result**: The app automatically calculates your personal cost

### Group Calculator
1. **Add people**: Add each person in the group
2. **Add products per person**: For each person, add their individual products and prices
3. **Set Pyszne Pay status**: Check the box for people who have Pyszne Pay discount
4. **Configure fees**: Enter delivery and service fees (shared among all people)
5. **View results**: See individual costs for each person and total order summary

## Examples

### Individual Calculator Example:
- Your products: 25.50 PLN + 8.00 PLN = 33.50 PLN
- Pyszne Pay discount: 0 PLN (not checked)
- Delivery fee: 5.00 PLN
- Service fee: 2.50 PLN
- Total people: 2

**Calculation**: (33.50 - 0) + (5.00 + 2.50) / 2 = 33.50 + 3.75 = **37.25 PLN**

### Group Calculator Example:
- Alice: 25.00 PLN (has Pyszne Pay)
- Bob: 20.00 PLN (no Pyszne Pay)
- Delivery fee: 6.00 PLN
- Service fee: 4.00 PLN

**Individual costs**:
- Alice: (25.00 - 25.00) + (6.00 + 4.00) / 2 = 0.00 + 5.00 = **5.00 PLN**
- Bob: (20.00 - 0) + (6.00 + 4.00) / 2 = 20.00 + 5.00 = **25.00 PLN**

**Total order cost**: (25.00 + 20.00 - 25.00) + (6.00 + 4.00) = 20.00 + 10.00 = **30.00 PLN**

## Project Structure

```
src/
├── components/
│   ├── ui/                      # shadcn/ui components
│   ├── IndividualCalculator.tsx # Individual calculator component
│   ├── GroupCalculator.tsx      # Group calculator component
│   └── PyszneCalculator.tsx     # Main component with tabs
├── layouts/
│   └── Layout.astro             # Page layout
├── pages/
│   ├── index.astro              # Main application page
│   └── test.astro               # Test page for calculator logic
├── styles/
│   └── global.css               # Global styles
└── utils/
    └── calculator.ts            # Calculator logic and utilities
```

## Testing

Visit `/test` to see automated tests of the calculator logic with various scenarios.

## Deployment

This project has been configured for static site generation to ensure compatibility with static hosting platforms like Vercel and GitHub Pages.

### Configuration Changes Made

The project was originally configured for server-side rendering (SSR) which caused 404 errors on static hosting platforms. The following changes were made to fix deployment issues:

#### What Was Wrong
- **Original configuration**: [`output: 'server'`](astro.config.mjs:7) in [`astro.config.mjs`](astro.config.mjs)
- **Node.js adapter**: The project included `@astrojs/node` adapter for server-side rendering
- **Dynamic routes**: Routes like [`/individual/[data]`](src/pages/individual/[data].astro) and [`/group/[data]`](src/pages/group/[data].astro) were not properly configured for static generation
- **Result**: 404 errors when accessing dynamic routes on static hosting platforms

#### Changes Made
1. **Static output configuration**: Changed [`output: 'server'`](astro.config.mjs:7) to [`output: 'static'`](astro.config.mjs:7) in [`astro.config.mjs`](astro.config.mjs)
2. **Removed Node.js adapter**: Removed server-side rendering adapter configuration
3. **Added [`getStaticPaths()`](src/pages/individual/[data].astro:13) functions**: Added to dynamic routes [`[data].astro`](src/pages/individual/[data].astro) files
4. **Client-side processing**: Moved URL parameter processing to client-side components using [`client:load`](src/pages/individual/[data].astro:29) directive

#### Why This Fixes the Issue
- **Static generation**: All pages are pre-built at build time, eliminating server dependencies
- **Client-side routing**: Dynamic data processing happens in the browser, not on the server
- **Platform compatibility**: Static files work on any hosting platform without server requirements

### Build Verification

Before deploying, verify your build works correctly:

```bash
# Build the project
npm run build

# Preview the built site locally
npm run preview
```

**Verification checklist:**
- [ ] Build completes without errors
- [ ] Preview server starts successfully at `http://localhost:4321`
- [ ] All routes are accessible (/, /individual, /group)
- [ ] Dynamic routes work with URL parameters
- [ ] Calculator functionality works in preview mode

### Deploying to Vercel

#### Method 1: GitHub Integration (Recommended)

1. **Push to GitHub**: Ensure your code is pushed to a GitHub repository
2. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com) and sign in
   - Click "New Project"
   - Import your GitHub repository
3. **Configure build settings**:
   - **Framework Preset**: Astro
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
4. **Deploy**: Click "Deploy" - Vercel will automatically build and deploy your site

#### Method 2: Vercel CLI

```bash
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Deploy from project directory
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? (select your account)
# - Link to existing project? No
# - Project name? (accept default or customize)
# - Directory? ./
# - Override settings? No
```

#### Vercel Configuration File (Optional)

Create [`vercel.json`](vercel.json) in your project root for custom configuration:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "astro"
}
```

### Deploying to GitHub Pages

#### Prerequisites
- GitHub repository with your code
- GitHub Actions enabled for your repository

#### Setup Steps

1. **Create GitHub Actions workflow**:
   Create [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build site
        run: npm run build
      
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

2. **Configure GitHub Pages**:
   - Go to your repository settings
   - Navigate to "Pages" section
   - Set source to "GitHub Actions"
   - Save the configuration

3. **Deploy**:
   - Push changes to the `main` branch
   - GitHub Actions will automatically build and deploy your site
   - Your site will be available at `https://yourusername.github.io/repository-name`

#### Custom Domain (Optional)

To use a custom domain with GitHub Pages:

1. **Add CNAME file**: Create [`CNAME`](CNAME) in your [`public/`](public/) directory:
```
yourdomain.com
```

2. **Configure DNS**: Point your domain's DNS to GitHub Pages:
   - For apex domain: A records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - For subdomain: CNAME record to `yourusername.github.io`

### Deployment Verification

After deployment, verify your application works correctly:

#### Basic Functionality Tests
1. **Homepage**: Visit your deployed URL and confirm the main page loads
2. **Navigation**: Test navigation between Individual and Group calculators
3. **Calculator functions**:
   - Add products and verify calculations
   - Test Pyszne Pay discount functionality
   - Verify delivery and service fee calculations

#### Dynamic Route Tests
1. **Individual calculator sharing**:
   - Create a calculation with products
   - Use the share functionality to generate a URL
   - Visit the shared URL and verify data loads correctly
   - Example URL format: `https://yoursite.com/individual/compressed-data-string`

2. **Group calculator sharing**:
   - Create a group calculation with multiple people
   - Generate and test share URLs
   - Example URL format: `https://yoursite.com/group/compressed-data-string`

#### URL Parameter Processing Tests
1. **Direct URL access**: Test accessing dynamic routes directly via URL
2. **Browser refresh**: Refresh pages with URL parameters and verify data persists
3. **Back/forward navigation**: Test browser navigation with shared URLs

### Troubleshooting Common Issues

#### Build Failures

**Error: "Cannot resolve module"**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

**Error: "Output directory not found"**
- Verify [`astro.config.mjs`](astro.config.mjs) has [`output: 'static'`](astro.config.mjs:7)
- Check that build command is `npm run build`
- Ensure output directory is set to `dist`

#### 404 Errors on Deployed Site

**Dynamic routes return 404**:
- Verify [`getStaticPaths()`](src/pages/individual/[data].astro:13) functions are present in dynamic route files
- Check that components use [`client:load`](src/pages/individual/[data].astro:29) directive for client-side processing
- Ensure URL parameter processing happens client-side, not server-side

**Assets not loading**:
- Check that all assets are in the [`public/`](public/) directory
- Verify asset paths are relative, not absolute
- For GitHub Pages with custom paths, ensure base URL is configured correctly

#### Vercel-Specific Issues

**Build timeout**:
- Optimize dependencies and build process
- Consider upgrading Vercel plan for longer build times

**Function size limits**:
- Ensure you're using static output, not serverless functions
- Verify [`astro.config.mjs`](astro.config.mjs) configuration is correct

#### GitHub Pages-Specific Issues

**Workflow fails**:
- Check that GitHub Actions are enabled for your repository
- Verify workflow file syntax and indentation
- Ensure repository has proper permissions set

**Site not updating**:
- Check GitHub Actions tab for build status
- Verify changes are pushed to the correct branch (usually `main`)
- Clear browser cache and try accessing site in incognito mode

### Performance Optimization

For better deployment performance:

1. **Optimize images**: Compress images in [`public/`](public/) directory
2. **Minimize dependencies**: Remove unused packages from [`package.json`](package.json)
3. **Enable compression**: Most hosting platforms automatically compress static files
4. **Use CDN**: Both Vercel and GitHub Pages provide global CDN by default

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory, ready for deployment to any static hosting platform.
