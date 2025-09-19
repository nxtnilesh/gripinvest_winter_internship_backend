# # Multi-stage build for production
# FROM node:24-alpine as builder

# # Set working directory
# WORKDIR /app

# # Copy package files
# COPY package*.json ./

# # Install dependencies
# RUN npm ci

# # Copy source code
# COPY . .

# # Build the application
# RUN npm run build

# # Production stage
# FROM nginx:alpine

# # Copy built assets from builder stage
# COPY --from=builder /app/dist /usr/share/nginx/html

# # Copy nginx configuration
# COPY nginx.conf /etc/nginx/nginx.conf

# # Expose port
# EXPOSE 80

# # Health check
# HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
#   CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

# # Start nginx
# CMD ["nginx", "-g", "daemon off;"]



# Multi-stage build for production
# FROM node:24-alpine as builder

# # Set working directory
# WORKDIR /app

# # Copy package files
# COPY package*.json ./

# # Install dependencies
# RUN npm ci

# # Copy source code
# COPY . .

# # Build the application
# RUN npm run build

# # Production stage
# FROM node:24-alpine

# # Set working directory
# WORKDIR /app

# # Copy only built files and necessary configs
# COPY --from=builder /app/dist ./dist
# COPY package*.json ./

# # Install only production dependencies
# RUN npm ci --omit=dev

# # Expose app port
# EXPOSE 3000

# # Health check
# HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
#   CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

# # Start app (adjust if you use a custom start script)
# CMD ["npm", "dev"]

# Use Node.js base image
FROM node:24-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (include dev)
RUN npm install

# Copy source code
COPY . .

# Expose frontend dev server port
EXPOSE 3000

# Run in dev mode (Next.js / React / Vite etc.)
CMD ["npm", "run", "dev"]
