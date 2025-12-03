FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --only=production

COPY . .

# porta usada no .env (ex.: 9923)
EXPOSE 9923

ENV NODE_ENV=production

CMD ["node", "index.js"]