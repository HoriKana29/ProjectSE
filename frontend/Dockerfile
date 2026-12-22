# syntax=docker/dockerfile:1

# ------------------------------------------------------------
# Stage 1: build static files ด้วย Vite
# ------------------------------------------------------------
FROM node:26-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# สคริปต์ build คือ "tsc -b && vite build" ผลลัพธ์ออกที่ /app/dist
RUN npm run build

# ------------------------------------------------------------
# Stage 2: เสิร์ฟด้วย nginx
# image สุดท้ายมีแค่ไฟล์ static ไม่มี node_modules ติดไปด้วย
# ------------------------------------------------------------
FROM nginx:1-alpine

COPY --from=build /app/dist /usr/share/nginx/html

# entrypoint ของ nginx image จะรัน envsubst กับไฟล์ใน /etc/nginx/templates
# แล้วเขียนผลลัพธ์ลง /etc/nginx/conf.d/default.conf ตอน container เริ่มทำงาน
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template

# ค่าตั้งต้น docker-compose จะ override อีกที
ENV NGINX_PROXY=http://backend:3000
# แทนที่เฉพาะ NGINX_PROXY เท่านั้น เพื่อไม่ให้ envsubst ไปกิน $uri $host $http_upgrade
ENV NGINX_ENVSUBST_FILTER=NGINX_PROXY

EXPOSE 6000
