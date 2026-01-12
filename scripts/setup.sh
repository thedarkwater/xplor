#!/bin/bash

echo "🚀 Setting up Xplor project..."

# Check if .env exists
if [ ! -f .env ]; then
  echo "📝 Creating .env file..."
  cp .env.example .env
  echo "✅ .env created. Please update it with your values."
else
  echo "✅ .env already exists"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npm run prisma:generate

# Run type check
echo "🔍 Running type check..."
npm run type-check

# Run tests
echo "🧪 Running tests..."
npm test

echo "✅ Setup complete! You can now:"
echo "  - Run 'npm run dev' to start development"
echo "  - Run 'npm test' to run tests"
echo "  - Run 'npm run prisma:studio' to open database UI"
echo "  - Run 'docker-compose up' to start with Docker"
