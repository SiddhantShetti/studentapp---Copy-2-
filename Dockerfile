FROM node:18-alpine

WORKDIR /app

# Copy package files and install only production dependencies (add express if missing)
COPY package*.json ./
RUN npm install --production || npm install

# Copy the rest of the app
COPY . .

EXPOSE 3000

CMD ["node", "index.js"]
