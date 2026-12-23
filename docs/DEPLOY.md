# Deployment Guide (SE01)

คู่มือนำ ProjectSE ขึ้นเซิร์ฟเวอร์ของมหาวิทยาลัยด้วย Docker

อ้างอิงแนวทางจาก [potikanond/fs69-deploy](https://github.com/potikanond/fs69-deploy)
และ [Tutorial - Build Docker Image using Github Action](https://gist.github.com/potikanond/4f0f1af4a9d63cc1a5e9a50c03b4531c)
(เนื้อหาถูกเรียบเรียงใหม่เพื่อให้ตรงกับโครงสร้างโปรเจกต์นี้)

---

## 1. ภาพรวมสถาปัตยกรรม

```
                      ┌──────────────── VM ของมอ ────────────────┐
  browser ──:6001──►  │  frontend (nginx)                        │
                      │    /            → ไฟล์ static จาก Vite    │
                      │    /api/        → proxy ─┐               │
                      │    /socket.io/  → proxy ─┤               │
                      │                          ▼               │
          (dev):3001──►  backend (Express + Prisma + Socket.IO)   │
                      │                          │               │
                      │                          ▼               │
          (dev):5001──►  db (PostgreSQL 18)                       │
                      └──────────────────────────────────────────┘
```

**หน้าเว็บเรียก backend แบบ relative path เสมอ** (`/api`, `/socket.io`)
ไม่มีการ hardcode `http://localhost:3000` อีกแล้ว เพราะ Vite ฝังค่าลงไฟล์ JS
ตั้งแต่ตอน build จึงแก้ทีหลังด้วย environment variable ไม่ได้

- ตอน dev: Vite dev server เป็นคน proxy ให้ (ดู `frontend/vite.config.ts`)
- ตอน deploy: nginx ใน frontend container เป็นคน proxy ให้

ผลคือ browser เห็นแค่ origin เดียว ไม่มีปัญหา CORS และ cookie ข้าม origin

---

## 2. ไฟล์ที่เกี่ยวข้อง

| ไฟล์ | หน้าที่ |
|---|---|
| `docker-compose.yml` | นิยาม 3 service, network, volume |
| `.env.example` | แม่แบบค่า config คัดลอกเป็น `.env` บนเซิร์ฟเวอร์ |
| `_entrypoint/init.sh` | สร้าง app user ใน postgres รันครั้งเดียวตอนสร้าง volume ใหม่ |
| `backend/Dockerfile` | สร้าง image ของ backend |
| `backend/docker-entrypoint.sh` | รัน `prisma migrate deploy` ให้จบก่อนสตาร์ต Express |
| `frontend/Dockerfile` | build ด้วย Vite แล้วเสิร์ฟด้วย nginx |
| `frontend/nginx/default.conf.template` | SPA fallback + reverse proxy + WebSocket upgrade |
| `.github/workflows/docker-publish.yml` | build และ push image ขึ้น Docker Hub |
| `.gitattributes` | บังคับ `*.sh` เป็น LF ไม่ให้ Windows แปลงเป็น CRLF |

---

## 3. ตั้งค่า GitHub Actions (ทำครั้งเดียว)

1. ที่ Docker Hub: Profile > Account settings > Personal access tokens
   สร้าง token สิทธิ์ **Repo Read & Write** แล้วคัดลอกไว้
2. ที่ GitHub repo: Settings > Secrets and variables > Actions
   เพิ่ม repository secrets สองตัว

   | ชื่อ | ค่า |
   |---|---|
   | `DOCKERHUB_USERNAME` | `mysea007` |
   | `DOCKERHUB_TOKEN` | access token จากข้อ 1 |

3. push เข้า `main` ครั้งถัดไป workflow จะ build และ push ให้อัตโนมัติ
   - `mysea007/se-backend:latest`
   - `mysea007/se-frontend:latest`

ถ้าอยากติดเวอร์ชันแบบ semver:

```bash
git tag v1.0.0 && git push origin v1.0.0
```

จะได้ tag `:1.0.0` เพิ่มมาอีกหนึ่ง

---

## 4. Deploy บนเซิร์ฟเวอร์

### 4.1 ssh เข้าไปแล้วเตรียมไฟล์

เซิร์ฟเวอร์ไม่ต้องมี source code ทั้งโปรเจกต์ ต้องการแค่ 3 อย่าง
คือ `docker-compose.yml`, `.env` และโฟลเดอร์ `_entrypoint`
แต่ clone ทั้ง repo มาเลยก็ง่ายกว่า

```bash
ssh <user>@<server>

git clone <repo-url> ProjectSE
cd ProjectSE
```

### 4.2 สร้างและแก้ `.env`

```bash
cp .env.example .env
nano .env
```

ค่าที่ **ต้อง** เติม

| ตัวแปร | วิธีหาค่า |
|---|---|
| `POSTGRES_PASSWORD` | `openssl rand -hex 16` |
| `POSTGRES_APP_PASSWORD` | `openssl rand -hex 16` |
| `SESSION_SECRET` | `openssl rand -hex 64` (ต้องได้ hex 128 ตัวพอดี) |
| `PUBLIC_ORIGIN` | `https://se01.cpecmu.com` (ต้องเป็น https ไม่มีพอร์ต ไม่มี `/` ท้าย) |

> **ระวังเรื่องรหัสผ่าน** ใช้เฉพาะ `A-Z a-z 0-9` เท่านั้น
> เพราะ `POSTGRES_APP_PASSWORD` ถูกนำไปต่อเป็น `DATABASE_URL`
> ถ้ามี `@ : / # ?` ปนอยู่ URL จะเพี้ยนและ Prisma ต่อฐานข้อมูลไม่ได้
> คำสั่ง `openssl rand -hex` ให้ผลเป็น hex อยู่แล้วจึงปลอดภัย

> **`PUBLIC_ORIGIN` ต้องตรงกับที่พิมพ์ใน browser เป๊ะ ๆ** ห้ามมี `/` ต่อท้าย
> `backend/src/config/env.ts` ตรวจค่านี้ด้วย zod ถ้าผิดรูปแบบ container
> จะ `process.exit(1)` ทันทีตอนบูต และ `docker compose logs backend`
> จะบอกว่าตัวแปรไหนผิด

### 4.3 ตรวจ `_entrypoint/init.sh`

```bash
chmod +x ./_entrypoint/init.sh

# ตรวจว่าไม่มี CRLF ปนมาจาก Windows (ต้องไม่เจอ ^M)
cat -A ./_entrypoint/init.sh | head -3
```

ถ้าเจอ `^M` ท้ายบรรทัดให้แปลงด้วย `dos2unix ./_entrypoint/init.sh`
ปกติไม่ควรเจอเพราะ `.gitattributes` บังคับ LF ไว้แล้ว

### 4.4 สตาร์ต

```bash
docker compose up -d --force-recreate
```

compose จะทำตามลำดับนี้

1. สร้าง network และ volume
2. สตาร์ต `db` แล้วรัน `_entrypoint/init.sh` สร้าง `appuser`
3. รอจน healthcheck ของ `db` ผ่าน (`pg_isready` + `SELECT 1`)
4. สตาร์ต `backend` ซึ่งจะรัน `prisma migrate deploy` ให้จบก่อน แล้วค่อยเปิด Express
5. สตาร์ต `frontend`

### 4.5 ตรวจว่าขึ้นครบ

```bash
docker compose ps
docker compose logs -f backend
curl http://localhost:6001/api/health        # คาดหวัง {"status":"ok"}
curl http://localhost:6001/api/health/ready  # คาดหวัง {"ready":true,"database":"connected"}
cat logs/migration.log
```

จากนั้นเปิด browser ไปที่ `http://<ip-ของ VM>:6001`

### 4.6 อัปเดตเวอร์ชันใหม่

```bash
docker compose pull
docker compose up -d
```

ขั้นตอนเต็ม การสำรองข้อมูล และการย้อนกลับเวอร์ชัน ดูที่ [UPDATE.md](UPDATE.md)

---

## 5. จุดที่พลาดกันบ่อย

**เข้าเว็บไม่ได้เลย** — ตรวจว่า firewall ของ VM เปิดพอร์ต 6001 แล้วหรือยัง
และ `docker compose ps` ต้องเห็น `0.0.0.0:6001->6000/tcp`

**`backend` restart วนไม่หยุด** — เกือบทุกครั้งคือ env ผิดรูปแบบ
ดูข้อความจาก `docker compose logs backend` มันจะไล่บอกเป็นรายตัวแปร

**แก้ `.env` แล้วไม่มีผล** — ต้อง `docker compose up -d --force-recreate`
ไม่ใช่แค่ `restart` เพราะ environment ถูกฝังตอนสร้าง container

**แก้ `_entrypoint/init.sh` แล้วไม่มีผล** — postgres รันสคริปต์ใน
`/docker-entrypoint-initdb.d` เฉพาะตอนที่ data volume ยังว่างเท่านั้น
ถ้าจะให้มีผลต้องล้าง volume ก่อน

```bash
docker compose down -v   # ระวัง คำสั่งนี้ลบข้อมูลในฐานข้อมูลทั้งหมด
docker compose up -d
```

**WebSocket ต่อไม่ติด (หน้า Dashboard ขึ้น "เชื่อมต่อ Backend ไม่สำเร็จ")** — เช็คว่า `PUBLIC_ORIGIN` ตรงกับ URL ที่ใช้จริง
`backend/src/index.ts` มี `allowRequest` ที่เทียบ header `Origin`
กับ `FRONTEND_ORIGIN` แบบตรงตัว ถ้าไม่ตรงจะได้ HTTP 400 แทน 101
ใน `docker compose logs frontend` จะเห็นบรรทัด `GET /socket.io/... 400 9`
(9 ไบต์คือข้อความ `Forbidden`) สาเหตุที่เคยเจอคือใส่ `http://` แต่ browser เปิดเป็น `https://`

---

## 6. สิ่งที่ยังค้างอยู่

### 6.1 ย้ายไป HTTPS

มอมี HTTPS ครอบหน้า `se01.cpecmu.com` อยู่แล้ว (proxy ของมอรับ https แล้วส่งต่อเป็น http
มาที่พอร์ต 6001 ของ VM) ข้อ 2 ด้านล่างจึงทำแล้ว เหลือข้อ 1 และ 3

ตอนนี้ `.env.example` ตั้ง `NODE_ENV=development` ไว้ชั่วคราว
เพราะ `backend/src/config/session.ts` ตั้ง `secure: env.NODE_ENV === "production"`
ถ้าตั้งเป็น `production` แต่เข้าเว็บผ่าน `http://` ธรรมดา
browser จะไม่ส่ง session cookie กลับมา ล็อกอินจะพังทันที

ข้อแลกเปลี่ยนของการใช้ `development` บนเซิร์ฟเวอร์

- `POST /api/health/session` ซึ่งเป็น route สำหรับ debug จะเปิดใช้งานอยู่
  (ดู `backend/src/routes/health.routes.ts`)
- `auth.controller.ts` จะส่งรายละเอียด error กลับไปให้ client มากกว่าปกติ

ยอมรับได้ในช่วงพัฒนา แต่ **ก่อนส่งงานจริงควรเปลี่ยนเป็น `production`**

เมื่อได้ HTTPS แล้วต้องทำ 3 อย่าง

1. `.env`: `NODE_ENV=production`
2. `.env`: `PUBLIC_ORIGIN=https://<โดเมน>`
3. `backend/src/app.ts`: เพิ่ม `app.set("trust proxy", 1)` ก่อน `app.use(sessionMiddleware)`

ข้อ 3 จำเป็นเพราะ reverse proxy คุยกับ backend ด้วย http
ถ้าไม่ตั้ง `trust proxy` express-session จะเห็น `req.protocol === "http"`
แล้วปฏิเสธการตั้ง cookie ที่มี `secure: true`

### 6.2 เปิดพอร์ต backend และ db ออกนอก

ตอนนี้เปิด `3001` และ `5001` ไว้เพื่อความสะดวกในการ dev
ซึ่งต่างจากแม่แบบของอาจารย์ที่ไม่เปิดทั้งคู่

การเปิดพอร์ตฐานข้อมูลออกอินเทอร์เน็ตเป็นความเสี่ยงจริง
ก่อนส่งงานควรคอมเมนต์ `ports` ของ `db` (และ `backend`) ใน `docker-compose.yml` ทิ้ง
แล้วให้ `frontend` เป็นทางเข้าเดียว

ถ้ายังอยากต่อฐานข้อมูลจากเครื่องตัวเองโดยไม่เปิดพอร์ต ใช้ SSH tunnel แทน

```bash
ssh -L 5001:localhost:5001 <user>@<server>
```

### 6.3 Google OAuth

ค่า `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` ใน `.env.example`
เป็น placeholder ที่ผ่าน validation พอให้ container บูตขึ้นได้เท่านั้น
กดล็อกอินด้วย Google จริงจะยังไม่ผ่าน

ถ้าจะใช้ Google OAuth จริงต้องไปเพิ่ม redirect URI นี้ใน Google Cloud Console

```
<PUBLIC_ORIGIN>/api/auth/google/callback
```

เมื่อย้ายไปใช้ CMU OAuth ตามแผน จะต้องแก้
`backend/src/config/google.ts`, `backend/src/config/env.ts`
และ `backend/src/controllers/auth.controller.ts`

### 6.4 ขนาด image ของ backend

ตอนนี้ image ติดตั้ง `devDependencies` ไปด้วย เพราะ

- runtime รันด้วย `tsx` (โปรเจกต์ตั้ง `noEmit: true` จึงไม่มีขั้นตอน compile เป็น JS)
- entrypoint เรียก `prisma` CLI เพื่อรัน `migrate deploy`

ถ้าอยากได้ image เล็กลง ต้องเพิ่ม `tsconfig.build.json` ที่ตั้ง `outDir`
แล้วแยกเป็น multi-stage build โค้ดพร้อมอยู่แล้วเพราะ import ใช้นามสกุล `.js`
ตามแบบ ESM อยู่ก่อนหน้านี้ ยังไม่เร่งด่วน

### 6.5 Container รันด้วย root

backend container รันด้วย root เพื่อให้เขียน `/app/logs`
ที่ bind mount มาจาก host ได้โดยไม่ต้องจัดการ uid ให้ตรงกัน
เป็นจุดที่ควรปรับปรุงถ้ามีเวลา
