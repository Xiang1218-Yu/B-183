FROM node:20-alpine

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install

COPY . .

EXPOSE 5173

# Start development server with host exposure
CMD ["npm", "run", "dev", "--", "--host"]
