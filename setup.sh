#!/bin/bash
# Sets up the Blog Platform: installs dependencies, builds the frontend,
# and seeds the database with demo content.
set -e

echo "==> Installing backend dependencies..."
cd "$(dirname "$0")/backend"
npm install

echo ""
echo "==> Installing frontend dependencies..."
cd ../frontend
npm install

echo ""
echo "==> Building frontend for production..."
npm run build

echo ""
echo "==> Seeding the database with demo content..."
cd ../backend
npm run seed

echo ""
echo "✓ Setup complete!"
echo ""
echo "To start the app, run:"
echo "  cd backend && npm start"
echo ""
echo "Then open http://localhost:5000 in your browser."
echo ""
echo "Demo accounts:"
echo "  alice@example.com / password123"
echo "  bob@example.com   / password123"
