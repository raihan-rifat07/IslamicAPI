FROM node:20-alpine

RUN apk add --no-cache ca-certificates tzdata

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts

COPY . .

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=8s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/v1/system/health || exit 1

CMD ["node", "server.js"]
