# Usa Node.js 18 LTS
FROM node:18-alpine

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .

EXPOSE 3000

CMD ["npx", "nodemon", "src/index.js"]
