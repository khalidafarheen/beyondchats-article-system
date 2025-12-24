#!/bin/bash

echo "🚀 Starting BeyondChats Article Management System..."
echo "=================================================="

# Function to check if a port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 0
    else
        return 1
    fi
}

# Start API Server
echo "📡 Starting API Server..."
cd api-server

# Install Python dependencies if needed
if [ ! -f ".deps_installed" ]; then
    echo "📦 Installing Python dependencies..."
    pip3 install -r requirements.txt
    touch .deps_installed
fi

# Start the server
python3 server.py &
API_PID=$!
echo "✅ API Server started (PID: $API_PID) on http://localhost:8000"

# Wait for API to be ready
echo "⏳ Waiting for API server to be ready..."
for i in {1..10}; do
    if check_port 8000; then
        echo "✅ API Server is ready!"
        break
    fi
    sleep 1
done

# Start React Frontend
echo ""
echo "🎨 Starting React Frontend..."
cd ../react-frontend

# Install Node.js dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing React dependencies..."
    npm install
fi

# Start React app
npm start &
REACT_PID=$!
echo "✅ React Frontend started (PID: $REACT_PID) on http://localhost:3000"

# Setup Node.js Enhancer
echo ""
echo "🤖 Setting up Node.js Article Enhancer..."
cd ../nodejs-enhancer

# Install Node.js dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing Node.js dependencies..."
    npm install
fi

echo "✅ Node.js Enhancer ready"

echo ""
echo "🎉 All services started successfully!"
echo "=================================================="
echo ""
echo "📊 Service Status:"
echo "   • API Server:     http://localhost:8000/articles"
echo "   • React Frontend: http://localhost:3000"
echo "   • Enhancer:       Ready (run 'npm start' in nodejs-enhancer/)"
echo ""
echo "🧪 Quick Tests:"
echo "   • Test API:       curl http://localhost:8000/articles"
echo "   • Run Enhancer:   cd nodejs-enhancer && npm start"
echo ""
echo "⚠️  Important: Add your OpenAI API key to nodejs-enhancer/config.js"
echo ""
echo "⏹️  Press Ctrl+C to stop all services"

# Keep script running and handle cleanup
cleanup() {
    echo ""
    echo "🛑 Stopping services..."
    kill $API_PID 2>/dev/null
    kill $REACT_PID 2>/dev/null
    echo "✅ All services stopped"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Wait for user to stop
wait
