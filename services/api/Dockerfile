FROM node:20-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm install --no-audit --no-fund
COPY tsconfig.json ./
COPY src ./src
RUN npm run build
RUN mkdir -p /app/data
EXPOSE 3000
CMD ["node", "dist/index.js"]
