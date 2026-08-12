FROM node:20-bookworm-slim AS build
WORKDIR /src
COPY package.json ./
COPY apps/web/package.json apps/web/package.json
COPY services/api/package.json services/api/package.json
COPY services/runner/package.json services/runner/package.json
RUN npm install --no-audit --no-fund
COPY apps/web apps/web
COPY services/api services/api
RUN npm run build -w apps/web && npm run build -w services/api

FROM node:20-bookworm-slim AS app
WORKDIR /app/services/api
COPY services/api/package.json ./package.json
RUN npm install --omit=dev --no-audit --no-fund
WORKDIR /app
COPY --from=build /src/services/api/dist services/api/dist
COPY --from=build /src/apps/web/dist apps/web/dist
RUN mkdir -p services/api/data && chown -R node:node /app
WORKDIR /app/services/api
ENV NODE_ENV=production PORT=3000
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]
