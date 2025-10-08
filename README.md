# 🍕 Pyszne.pl Order Calculator

[![Astro](https://img.shields.io/badge/Astro-5.14.1-FF5D01?style=flat&logo=astro&logoColor=white)](https://astro.build/)
[![React](https://img.shields.io/badge/React-19.2.0-61DAFB?style=flat&logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Latest-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1.14-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat&logo=vercel&logoColor=white)](https://vercel.com/)

> **Split food delivery costs fairly and effortlessly**  
> A modern web calculator that eliminates the hassle of dividing Pyszne.pl orders among friends, roommates, or colleagues. Features dual calculation modes, advanced URL sharing with 70% compression, and intelligent Pyszne Pay discount handling.

---

## 🚀 Quick Start

```bash
# Clone and setup
git clone https://github.com/Guliveer/pyszne-calculator.git
cd pyszne-calculator
npm install

# Start developing
npm run dev
# → Open http://localhost:4321
```

---

## ✨ Key Features

### 🧮 **Dual Calculator Modes**
- **Individual Calculator**: Calculate your personal share of a group order
- **Group Calculator**: Manage multiple people with detailed per-person breakdowns

### 🔗 **Smart URL Sharing**
- Share calculations instantly with compressed URLs
- **Up to 70% size reduction** using advanced compression algorithms
- Persistent data storage with daily expiration

### 💰 **Intelligent Discount Handling**
- **Pyszne Pay discount**: Automatic 25 PLN per-person discount application
- **Configurable platform support** via [`config.json`](config.json)
- Fair cost distribution across all participants

### 🎯 **Advanced Features**
- **Dynamic product management**: Add/remove items on the fly
- **Automatic fee splitting**: Delivery and service fees divided equally
- **Input validation**: Robust error handling and non-negative price validation
- **Responsive design**: Seamless experience across all devices
- **Local storage**: Data persistence with smart expiration
- **Static site generation**: Optimal performance and SEO

---

## 📊 How It Works

### Individual Cost Formula
```
Individual Cost = (your_products_total - pyszne_pay_discount) + (delivery_fee + service_fee) ÷ total_people
```

### Group Total Formula
```
Total Cost = (all_products_total - pyszne_pay_discount × people_with_discount) + (delivery_fee + service_fee)
```

---

## 🎮 Usage Guide

### Individual Calculator
Perfect for calculating your share when someone else is organizing the order.

1. **📝 Add Your Items**: Enter the products you ordered with their prices
2. **⚙️ Configure Settings**:
   - ✅ Check "Pyszne Pay" if you have the discount
   - 🚚 Enter delivery fee (will be split among everyone)
   - 💼 Enter service fee (will be split among everyone)
   - 👥 Specify total number of people in the order
3. **💡 Get Your Cost**: Instantly see what you owe

### Group Calculator
Ideal for order organizers managing multiple people.

1. **👥 Add Participants**: Create entries for each person in the group
2. **🛒 Add Items Per Person**: Assign products and prices to each participant
3. **💳 Set Pyszne Pay Status**: Mark who has the discount activated
4. **💰 Configure Shared Costs**: Enter delivery and service fees
5. **📋 View Complete Breakdown**: See individual costs and order summary

---

## 💡 Real-World Examples

### Individual Calculator Scenario
You're part of a 3-person order and ordered items worth 28.50 PLN:

```
Your products: 15.00 PLN + 13.50 PLN = 28.50 PLN
Pyszne Pay: ✅ Activated (-25.00 PLN)
Delivery fee: 6.00 PLN ÷ 3 people = 2.00 PLN
Service fee: 3.00 PLN ÷ 3 people = 1.00 PLN

Your cost: (28.50 - 25.00) + 2.00 + 1.00 = 6.50 PLN
```

### Group Calculator Scenario
Office lunch order for 3 colleagues:

| Person | Items | Pyszne Pay | Individual Cost |
|--------|-------|------------|-----------------|
| Alice | 22.00 PLN | ✅ Yes | (22.00 - 25.00) + 3.33 = **3.33 PLN** |
| Bob | 18.50 PLN | ❌ No | (18.50 - 0) + 3.33 = **21.83 PLN** |
| Carol | 25.00 PLN | ❌ No | (25.00 - 0) + 3.33 = **28.33 PLN** |

*Shared costs: 6.00 PLN delivery + 4.00 PLN service = 10.00 PLN ÷ 3 = 3.33 PLN each*

**Total order: 53.50 PLN** (65.50 - 25.00 discount + 10.00 fees)

---

## 🛠️ Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **[Astro](https://astro.build/)** | 5.14.1 | Static site generation & web framework |
| **[React](https://reactjs.org/)** | 19.2.0 | Interactive UI components |
| **[TypeScript](https://www.typescriptlang.org/)** | Latest | Type-safe development |
| **[Tailwind CSS](https://tailwindcss.com/)** | 4.1.14 | Utility-first styling |
| **[shadcn/ui](https://ui.shadcn.com/)** | Latest | Modern UI component library |
| **[Lucide React](https://lucide.dev/)** | 0.545.0 | Beautiful icons |
| **[Radix UI](https://www.radix-ui.com/)** | Latest | Accessible primitives |

---

## 📁 Project Architecture

```
src/
├── components/
│   ├── ui/                          # shadcn/ui component library
│   │   ├── button.tsx               # Button component
│   │   ├── card.tsx                 # Card layouts
│   │   ├── checkbox.tsx             # Checkbox inputs
│   │   ├── input.tsx                # Form inputs
│   │   ├── label.tsx                # Form labels
│   │   └── tabs.tsx                 # Tab navigation
│   ├── CalculatorTabs.tsx           # Main tab switcher
│   ├── CurrencyInput.tsx            # Specialized currency input
│   ├── Footer.astro                 # Site footer
│   ├── GroupCalculator.tsx          # Group calculation logic
│   ├── Header.astro                 # Site header
│   └── IndividualCalculator.tsx     # Individual calculation logic
├── layouts/
│   └── Layout.astro                 # Base page layout
├── pages/
│   ├── group/
│   │   ├── [data].astro            # Shared group calculations
│   │   └── index.astro             # Group calculator page
│   ├── individual/
│   │   ├── [data].astro            # Shared individual calculations
│   │   └── index.astro             # Individual calculator page
│   └── index.astro                  # Homepage
├── styles/
│   └── global.css                   # Global styles & Tailwind imports
└── utils/
    ├── calculator.ts                # Core calculation logic
    ├── config.ts                    # Configuration management
    ├── inputHandling.ts             # Input validation & processing
    ├── storage.ts                   # Local storage management
    ├── urlCompression.ts            # URL compression algorithms
    └── urlSharing.ts                # Share functionality
```

---

## 🚀 Deployment

### Quick Deploy Options

| Platform | Status | Deploy Time |
|----------|--------|-------------|
| **[Vercel](https://vercel.com/)** | ✅ Recommended | ~2 minutes |
| **[GitHub Pages](https://pages.github.com/)** | ✅ Free | ~5 minutes |
| **[Netlify](https://netlify.com/)** | ✅ Compatible | ~3 minutes |

### Build Verification

Before deploying, ensure everything works:

```bash
# Build for production
npm run build

# Test the build locally
npm run preview
```

**✅ Verification Checklist:**
- [ ] Build completes without errors
- [ ] Preview server starts at `http://localhost:4321`
- [ ] All routes accessible (/, /individual, /group)
- [ ] Dynamic routes work with URL parameters
- [ ] Calculator functionality works correctly
- [ ] Share URLs generate and load properly

---

## 📦 Vercel Deployment

### Method 1: GitHub Integration (Recommended)

1. **🔗 Connect Repository**
   - Visit [vercel.com](https://vercel.com) and sign in
   - Click "New Project" → Import from GitHub
   - Select your repository

2. **⚙️ Configure Build**
   ```
   Framework Preset: Astro
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```

3. **🚀 Deploy**
   - Click "Deploy"
   - Vercel handles the rest automatically

### Method 2: Vercel CLI

```bash
# Install and setup
npm install -g vercel
vercel login

# Deploy
vercel
# Follow the interactive prompts
```

### Optional: Custom Configuration

Create [`vercel.json`](vercel.json) for advanced settings:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "astro"
}
```

---

## 📄 GitHub Pages Deployment

### 1. Create Workflow File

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

### 2. Configure GitHub Pages

1. Go to repository **Settings** → **Pages**
2. Set source to **"GitHub Actions"**
3. Save configuration

### 3. Deploy

Push to `main` branch → GitHub Actions builds and deploys automatically

**Your site:** `https://yourusername.github.io/repository-name`

---

## 🔧 Configuration

### Platform Customization

Edit [`config.json`](config.json) to adapt for different food delivery platforms:

```json
{
  "platform_name": "Pyszne.pl",
  "discount_service_name": "Pyszne Pay",
  "discount_amount": 25.00,
  "currency": "PLN"
}
```

### Static Site Generation

The project uses [`output: 'static'`](astro.config.mjs:7) in [`astro.config.mjs`](astro.config.mjs) for optimal compatibility:

- ✅ **Static generation**: All pages pre-built at build time
- ✅ **Client-side routing**: Dynamic processing in browser
- ✅ **Platform compatibility**: Works on any static hosting
- ✅ **Performance**: Fast loading with CDN support

---

## 🧪 Testing & Validation

### Manual Testing Scenarios

**Individual Calculator:**
1. Add multiple products with various prices
2. Toggle Pyszne Pay discount on/off
3. Adjust number of people and verify cost changes
4. Test share URL generation and loading

**Group Calculator:**
1. Add 3+ people with different product combinations
2. Mix Pyszne Pay status across participants
3. Verify individual costs sum to total correctly
4. Test removing people and products

**URL Sharing:**
1. Create complex calculations
2. Generate share URLs
3. Open URLs in new browser/incognito
4. Verify data loads correctly

### Automated Validation

The calculator includes built-in validation:
- ✅ Non-negative price enforcement
- ✅ Required field validation
- ✅ Numeric input sanitization
- ✅ URL parameter validation

---

## 🐛 Troubleshooting

### Common Build Issues

**❌ "Cannot resolve module"**
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

**❌ "Output directory not found"**
- Verify [`astro.config.mjs`](astro.config.mjs) has [`output: 'static'`](astro.config.mjs:7)
- Ensure build command is `npm run build`
- Check output directory is set to `dist`

### Deployment Issues

**❌ 404 errors on dynamic routes**
- Verify [`getStaticPaths()`](src/pages/individual/[data].astro:13) functions exist
- Check components use [`client:load`](src/pages/individual/[data].astro:29) directive
- Ensure URL processing happens client-side

**❌ Assets not loading**
- Place assets in [`public/`](public/) directory
- Use relative paths, not absolute
- For GitHub Pages, configure base URL if needed

### Platform-Specific Issues

**Vercel:**
- Build timeout → Optimize dependencies
- Function limits → Ensure static output

**GitHub Pages:**
- Workflow fails → Check Actions permissions
- Site not updating → Verify correct branch, clear cache

---

## ⚡ Performance Features

### Optimization Highlights

- **🗜️ URL Compression**: Up to 70% size reduction for share links
- **💾 Smart Caching**: Local storage with daily expiration
- **📱 Responsive Design**: Optimized for all screen sizes
- **🚀 Static Generation**: Pre-built pages for instant loading
- **🌐 CDN Ready**: Compatible with global content delivery networks

### Performance Tips

1. **Optimize images**: Compress files in [`public/`](public/)
2. **Minimize dependencies**: Remove unused packages
3. **Enable compression**: Automatic on most platforms
4. **Use CDN**: Built-in with Vercel and GitHub Pages

---

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** changes: `git commit -m 'Add amazing feature'`
4. **Push** to branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### Development Setup

```bash
git clone https://github.com/yourusername/pyszne-calculator.git
cd pyszne-calculator
npm install
npm run dev
```

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 🙏 Acknowledgments

- **[Astro](https://astro.build/)** - For the amazing static site generation
- **[shadcn/ui](https://ui.shadcn.com/)** - For beautiful, accessible components
- **[Tailwind CSS](https://tailwindcss.com/)** - For utility-first styling
- **[Radix UI](https://www.radix-ui.com/)** - For accessible primitives

---

<div align="center">

**Made with ❤️ for fair food delivery cost splitting**

[🌟 Star this repo](https://github.com/Guliveer/pyszne-calculator) • [🐛 Report Bug](https://github.com/Guliveer/pyszne-calculator/issues) • [💡 Request Feature](https://github.com/Guliveer/pyszne-calculator/issues)

</div>
