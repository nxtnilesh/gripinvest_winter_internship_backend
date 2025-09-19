# # Use Node.js 18 LTS as base image
# FROM node:24-alpine

# # Set working directory
# WORKDIR /app

# # Copy package files
# COPY package*.json ./

# # Install dependencies
# RUN npm ci --only=production

# # Copy source code
# COPY . .

# # Generate Prisma client
# RUN npx prisma generate

# # Create logs directory
# RUN mkdir -p logs

# # Expose port
# EXPOSE 3001

# # Health check
# HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
#   CMD node -e "require('http').get('http://localhost:3001/api/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# # Start the application
# CMD ["npm", "start"]


# Use Node.js 24 (Debian based)
FROM node:24-alpine

# Set working directory
WORKDIR /app

# Install dependencies required by Prisma & OpenSSL
# RUN apt-get update && apt-get install -y openssl bash && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package*.json ./

# Install dependencies (only production deps)
RUN npm ci --only=production

# Copy rest of the app
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Ensure logs dir exists
RUN mkdir -p logs

# Expose API port
EXPOSE 3001

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/api/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Run migrations, seed, and then start app
# CMD npx prisma db push && npm run db:seed && npm start
CMD ["sh", "-c", "npx prisma db push && npm run db:seed && npm start"]
