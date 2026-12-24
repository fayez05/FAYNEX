# The server and the website together

FROM node:22-alpine

WORKDIR /app/server

# Packages first, so Docker reuses them when only the code changes
COPY server/package.json server/package-lock.json server/prisma.config.js ./
COPY server/prisma ./prisma
RUN npm ci --omit=dev --no-audit --no-fund

COPY server/src ./src

WORKDIR /app
COPY index.html 404.html ./
COPY css ./css
COPY js ./js
COPY images ./images
COPY pages ./pages
COPY dashboard ./dashboard

WORKDIR /app/server
USER node
EXPOSE 3000

# Update the tables, add the default data the first time, then start
CMD ["sh", "-c", "npm run db:migrate && npm run db:seed && exec node src/index.js"]
