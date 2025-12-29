FROM node:20-alpine AS build
WORKDIR /app

COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json

RUN npm --prefix backend install
RUN npm --prefix frontend install

COPY backend backend
COPY frontend frontend

RUN npm --prefix frontend run build
RUN npm --prefix backend run build
RUN mkdir -p backend/dist/public && cp -R frontend/dist/* backend/dist/public/

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY backend/package.json backend/package.json
RUN npm --prefix backend install --omit=dev

COPY --from=build /app/backend/dist backend/dist
COPY examples examples

EXPOSE 8080
CMD ["node", "backend/dist/index.js"]
