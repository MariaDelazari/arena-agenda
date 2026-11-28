FROM node:22-slim

ENV NODE_ENV=production \
    TZ=America/Sao_Paulo

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY tsconfig.json ./
COPY src ./src

USER node

EXPOSE 3333

CMD ["sh", "-c", "npm run seed && npm start"]
