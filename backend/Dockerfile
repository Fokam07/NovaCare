FROM node:22-alpine AS base

WORKDIR /app
RUN addgroup -S app -g 1001 && adduser -S app -u 1001 -G app

FROM base AS deps
COPY package.json ./
COPY prisma ./prisma
RUN npm install && npx prisma generate && chown -R app:app /app

FROM deps AS dev
COPY --chown=app:app tsconfig.json ./
COPY --chown=app:app prisma ./prisma
COPY --chown=app:app src ./src
RUN npx prisma generate
USER app
EXPOSE 3000
CMD ["npm", "run", "dev"]

FROM deps AS build
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM base AS prod-deps
COPY package.json ./
COPY prisma ./prisma
RUN npm install && npx prisma generate && npm prune --omit=dev

FROM base AS production
ENV NODE_ENV=production
COPY --from=prod-deps --chown=app:app /app/node_modules ./node_modules
COPY --from=build --chown=app:app /app/dist ./dist
COPY --chown=app:app package.json ./

USER app
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', r => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "dist/server.js"]