FROM node:22-alpine AS base
WORKDIR /app
RUN addgroup -S app -g 1001 && adduser -S app -u 1001 -G app

FROM node:22-alpine

WORKDIR /app

# Installer les dépendances
COPY package*.json ./
RUN npm ci

# Copier le code source
COPY . .

# Créer le répertoire .vite avec les bonnes permissions
RUN mkdir -p /app/node_modules/.vite && chmod 755 /app/node_modules/.vite

EXPOSE 5173

CMD ["npm", "run", "dev"]
