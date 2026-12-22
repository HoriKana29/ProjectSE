# syntax=docker/dockerfile:1

# ใช้ Debian slim แทน Alpine เพราะ Prisma schema engine (prisma migrate deploy)
# ต้องการ glibc + openssl ส่วน Alpine ใช้ musl ซึ่งเจอปัญหา binary target บ่อย
FROM node:26-trixie-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# ติดตั้ง dependencies ก่อน copy source code เพื่อให้ layer cache ใช้ซ้ำได้
# เวลาแก้แค่โค้ดจะไม่ต้อง npm ci ใหม่
COPY package.json package-lock.json ./

# ต้องเอา devDependencies มาด้วย เพราะ:
#   - runtime รันด้วย tsx (โปรเจกต์ตั้ง noEmit: true จึงไม่มีขั้นตอน compile เป็น JS)
#   - entrypoint เรียก prisma CLI เพื่อรัน migrate deploy
RUN npm ci --include=dev

COPY prisma7.config.ts tsconfig.json ./
COPY prisma ./prisma
COPY src ./src

# src/generated/prisma ถูก gitignore ไว้ จึงต้อง generate ใหม่ทุกครั้งที่ build
# Prisma 7 อ่าน config จาก prisma7.config.ts อัตโนมัติ ไม่ต้องส่ง --config
RUN npx prisma generate

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh && mkdir -p /app/logs

ENV NODE_ENV=production
ENV PORT=3000
# ซ่อนกล่องแจ้งเตือน "update available" ของ Prisma ไม่ให้รกใน log ตอน deploy
ENV PRISMA_HIDE_UPDATE_MESSAGE=1

EXPOSE 3000

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["npx", "tsx", "src/index.ts"]
