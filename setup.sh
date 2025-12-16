#!/bin/bash

echo "🏠 KosCC - Boarding House Management System"
echo "============================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}⚠️  Node.js is not installed. Please install Node.js v18+${NC}"
    exit 1
fi

echo -e "${BLUE}✓ Node.js version:${NC} $(node -v)"
echo ""

# Backend Setup
echo -e "${BLUE}📦 Setting up Backend...${NC}"
cd backend

if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
fi

# Initialize database
echo "Initializing database..."
node init-db.js

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Backend setup completed!${NC}"
else
    echo -e "${YELLOW}⚠️  Database initialization had issues. Check MySQL connection.${NC}"
fi

echo ""

# Frontend Setup
echo -e "${BLUE}📦 Setting up Frontend...${NC}"
cd ../frontend

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

echo -e "${GREEN}✓ Frontend setup completed!${NC}"

echo ""
echo -e "${GREEN}============================================${NC}"
echo -e "${GREEN}✓ Setup Complete!${NC}"
echo -e "${GREEN}============================================${NC}"
echo ""
echo "To start the application:"
echo ""
echo -e "${BLUE}Terminal 1 - Start Backend:${NC}"
echo "  cd backend && npm run dev"
echo ""
echo -e "${BLUE}Terminal 2 - Start Frontend:${NC}"
echo "  cd frontend && npm run dev"
echo ""
echo "Then open your browser to: http://localhost:3000"
echo ""
echo "Default Admin Account:"
echo "  Email: admin@kos.com"
echo "  Password: admin123"
echo ""
