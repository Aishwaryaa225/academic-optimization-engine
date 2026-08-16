#!/bin/bash

# Academic Optimization Engine - Deployment Script

echo "🚀 Starting deployment process..."

# Build the app
echo "📦 Building React app..."
npm run build

# Create production build
echo "📦 Creating production build..."
npm run build

# Install serve globally if not present
if ! command -v serve &> /dev/null; then
    echo "📦 Installing serve..."
    npm install -g serve
fi

# Serve the built app
echo "🌐 Starting production server..."
echo "App will be available at: http://localhost:5000"
echo "📱 Mobile-ready and optimized for sharing!"
echo ""
echo "🔗 Sharing Options:"
echo "1. GitHub Pages: npm run deploy:gh"
echo "2. Netlify: npm run deploy:netlify"
echo "3. Vercel: npm run deploy:vercel"
echo "4. Firebase: npm run deploy:firebase"
echo ""
echo "📱 Mobile Features:"
echo "- Progressive Web App (PWA)"
echo "- Service Worker for offline support"
echo "- Mobile-optimized CSS"
echo "- Touch-friendly interactions"
echo "- Share functionality"
echo "- Responsive design"
