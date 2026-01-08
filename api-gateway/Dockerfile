FROM node:18-alpine

WORKDIR /app

# Copy package.json from api-gateway
COPY api-gateway/package*.json ./
RUN npm install

# Copy api-gateway source code
COPY api-gateway/ .

# Copy public folder from root
COPY public/ ../public/

EXPOSE 5000

CMD ["npm", "start"]