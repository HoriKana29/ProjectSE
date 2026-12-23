# คู่มืออัปเดตโค้ดบนเซิร์ฟเวอร์ (SE01)

ใช้เมื่อมีโค้ดใหม่ที่ต้องการให้ขึ้นเว็บจริงที่ http://se01.cpecmu.com/
คู่มือติดตั้งครั้งแรกอยู่ที่ [DEPLOY.md](DEPLOY.md)

## ภาพรวม

```
เครื่องเรา ──push/merge──► GitHub (main) ──Actions──► Docker Hub ──pull──► VM
                                  build image           mysea007/se-*      docker compose
```

VM **ไม่ได้ build โค้ดเอง** แค่ดึง image ที่ GitHub Actions build ไว้แล้วมารัน
ดังนั้นโค้ดใหม่จะขึ้นเว็บได้ต้องผ่าน 3 ขั้น: merge เข้า `main` → รอ image ใหม่ → สั่ง pull บน VM

---

## ขั้นตอนปกติ (อัปเดตโค้ดทั่วไป)

### ขั้น 1: เตรียมโค้ดบนเครื่องตัวเอง

```bash
# ตรวจก่อนว่าโค้ดผ่าน
cd backend && npm run check
cd ../frontend && npm run build
```

`npm run build` ของ frontend รัน `tsc -b` ด้วย ถ้า type ผิด GitHub Actions จะ build ไม่ผ่านเช่นกัน
จึงควรเจอปัญหาตั้งแต่ตรงนี้

### ขั้น 2: merge เข้า `main`

เปิด Pull Request จาก branch ของคุณเข้า `main` แล้ว merge
(workflow ตั้งให้ทำงานเมื่อ push เข้า `main` เท่านั้น)

### ขั้น 3: รอ GitHub Actions build เสร็จ

ที่ GitHub ไปแท็บ **Actions** ดู workflow "Build and Push Docker Images"
ต้องขึ้นเครื่องหมายถูกสีเขียวทั้งสองงาน (`backend image`, `frontend image`)
ใช้เวลาประมาณ 2-5 นาที **ห้ามข้ามขั้นนี้** ถ้าสั่ง pull ก่อน build เสร็จ จะได้ image เก่ากลับมา

### ขั้น 4: อัปเดตบน VM

```bash
ssh se01@<ip-ของ-VM>
cd ~/ProjectSE

# ถ้าเน็ตของ VM หลุด ให้ล็อกอินก่อนตามที่ README-Internet-Access.txt บอก
git pull                                  # ดึง docker-compose.yml / _entrypoint ใหม่ (ถ้ามีการแก้)
docker compose pull                       # ดึง image ใหม่จาก Docker Hub
docker compose up -d                      # สร้าง container ใหม่เฉพาะตัวที่ image เปลี่ยน
```

`up -d` โดยไม่มี `--force-recreate` จะสร้างใหม่เฉพาะ service ที่ image หรือ config เปลี่ยน
ข้อมูลในฐานข้อมูลไม่ถูกแตะ เพราะอยู่ใน volume `SE01-pf-data`

### ขั้น 5: ตรวจว่าขึ้นจริง

```bash
docker compose ps                                  # ทุกตัวต้อง Up และ db/backend ต้อง (healthy)
curl http://localhost:6001/api/health/ready        # {"ready":true,"database":"connected"}
docker compose logs backend --tail 30              # ไม่ควรมี error
```

จากนั้นเปิด http://se01.cpecmu.com/ แล้วกด **Ctrl+F5** เพื่อข้าม cache ของ browser
ถ้ายังเห็นหน้าเก่าทั้งที่ container ใหม่แล้ว เกือบทุกครั้งคือ cache ของ browser

---

## กรณีพิเศษ

### A. แก้ฐานข้อมูล (เพิ่ม/แก้ตาราง)

migration รันอัตโนมัติทุกครั้งที่ backend container เริ่มทำงาน (`backend/docker-entrypoint.sh`)
คุณไม่ต้องรันเองบน VM แต่ต้อง commit ไฟล์ migration ให้ครบ

```bash
# เครื่องเรา: แก้ backend/prisma/schema.prisma แล้วสร้าง migration
cd backend
npx prisma migrate dev --name <ชื่อที่สื่อความหมาย>
git add prisma/migrations prisma/schema.prisma
git commit -m "feat(db): <อธิบาย>"
```

**ก่อน deploy migration ที่ลบหรือเปลี่ยนชนิดคอลัมน์ ให้สำรองข้อมูลก่อนเสมอ**

```bash
# บน VM
mkdir -p ~/backups
docker compose exec -T db pg_dump -U postgres entaneer > ~/backups/entaneer-$(date +%Y%m%d-%H%M).sql
ls -lh ~/backups
```

ถ้า migration พัง ดูสาเหตุที่ `docker compose logs backend` และ `cat logs/migration.log`
backend จะ restart วนจนกว่าจะแก้ ซึ่งตั้งใจไว้ เพราะไม่ให้เซิร์ฟเวอร์ทำงานต่อบนฐานข้อมูลที่ schema ไม่ตรง

กู้ข้อมูลคืนจากไฟล์สำรอง

```bash
docker compose stop backend
docker compose exec -T db psql -U postgres -d entaneer -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public; GRANT ALL ON SCHEMA public TO appuser;"
docker compose exec -T db psql -U postgres -d entaneer < ~/backups/<ไฟล์>.sql
docker compose start backend
```

### B. เพิ่มหรือแก้ตัวแปร env

ถ้าโค้ดใหม่ต้องใช้ env เพิ่ม ต้องแก้ **3 ที่** ไม่ใช่แค่ `.env`:

1. `backend/src/config/env.ts`: เพิ่มใน zod schema
2. `docker-compose.yml`: เพิ่มในส่วน `environment:` ของ backend (compose ส่งต่อเฉพาะตัวแปรที่ระบุไว้เท่านั้น
   แค่ใส่ใน `.env` ไม่พอ ตัวแปรจะไม่เข้า container)
3. `.env.example`: เพิ่มพร้อมคำอธิบาย เพื่อให้คนอื่นรู้ว่าต้องเติมอะไร

แล้วบน VM:

```bash
git pull
nano .env                                 # เติมค่าใหม่
docker compose up -d --force-recreate     # ต้อง --force-recreate เพราะ env ถูกฝังตอนสร้าง container
```

ถ้าลืมเติมค่าใน `.env` backend จะ `exit(1)` พร้อมบอกชื่อตัวแปรที่ผิดใน log

### C. แก้ `docker-compose.yml`

```bash
git pull
docker compose up -d
```

compose จะเทียบ config ใหม่กับของเดิมและสร้างเฉพาะ service ที่เปลี่ยน

### D. แก้ `_entrypoint/init.sh`

**จะไม่มีผล** เพราะ postgres รันสคริปต์นี้ครั้งเดียวตอน volume ว่าง ถ้าต้องการให้รันใหม่ต้องล้างฐานข้อมูล

```bash
# สำรองข้อมูลก่อน แล้วค่อย
docker compose down -v          # ลบข้อมูลทั้งหมด
docker compose up -d
```

ถ้าแค่ต้องการเพิ่ม user หรือสิทธิ์ ให้รัน SQL ตรง ๆ แทนจะปลอดภัยกว่า:
`docker compose exec db psql -U postgres -d entaneer -c "..."`

### E. เปลี่ยน config ของ nginx

ไฟล์ `frontend/nginx/default.conf.template` ถูกฝังอยู่ใน image
ต้อง merge เข้า `main` ให้ build ใหม่ แล้ว `docker compose pull && docker compose up -d` ตามปกติ
แก้ไฟล์บน VM ไม่มีผล

### F. เปลี่ยนไปใช้ HTTPS หรือ CMU OAuth

ดูหัวข้อ 6 ใน [DEPLOY.md](DEPLOY.md)

---

## ย้อนกลับเวอร์ชัน (Rollback)

ถ้าอัปเดตแล้วเว็บพัง วิธีที่เร็วที่สุดคือกลับไปใช้ image เวอร์ชันก่อนหน้า
ซึ่งทำได้ถ้าเราติด tag เวอร์ชันไว้ตั้งแต่ตอน deploy ที่ดี

**ติด tag ทุกครั้งที่ deploy ได้ดี** (ทำที่เครื่องเรา หลัง merge เข้า `main`):

```bash
git checkout main && git pull
git tag v1.0.1
git push origin v1.0.1
```

workflow จะ build และ push image tag `mysea007/se-backend:1.0.1` และ `:1.0.1` ของ frontend
(ตัด `v` ออกตามค่า `type=semver,pattern={{version}}`)

**ย้อนกลับบน VM:**

```bash
nano .env
# เปลี่ยนสองบรรทัดนี้เป็นเวอร์ชันที่ต้องการ
#   BACKEND_IMAGE_NAME=mysea007/se-backend:1.0.0
#   FRONTEND_IMAGE_NAME=mysea007/se-frontend:1.0.0
docker compose pull
docker compose up -d
```

เมื่อแก้ปัญหาและพร้อมกลับไปตามเวอร์ชันล่าสุด ให้เปลี่ยน tag กลับเป็น `latest`

> **ข้อควรระวัง:** การย้อนกลับ image ไม่ย้อน migration ของฐานข้อมูล
> ถ้าเวอร์ชันที่พังมี migration ที่เปลี่ยน schema ไปแล้ว ต้องกู้ข้อมูลจากไฟล์สำรองด้วย (หัวข้อ A)
> จึงควรสำรองข้อมูลทุกครั้งก่อน deploy migration

---

## เช็กลิสต์สั้น ๆ

**ก่อน deploy**
- [ ] `npm run check` (backend) และ `npm run build` (frontend) ผ่าน
- [ ] ถ้ามี migration: commit โฟลเดอร์ `prisma/migrations` แล้ว
- [ ] ถ้ามี env ใหม่: แก้ครบ 3 ที่ (`env.ts`, `docker-compose.yml`, `.env.example`)
- [ ] merge เข้า `main` แล้ว GitHub Actions เขียวทั้งสองงาน

**บน VM**
- [ ] (ถ้าเปลี่ยน schema) สำรองข้อมูลด้วย `pg_dump`
- [ ] `git pull && docker compose pull && docker compose up -d`
- [ ] `docker compose ps` ทุกตัวปกติ
- [ ] `curl http://localhost:6001/api/health/ready` ได้ `ready:true`
- [ ] เปิดเว็บแล้ว Ctrl+F5

---

## แก้ปัญหาเบื้องต้น

| อาการ | สาเหตุที่พบบ่อย | วิธีแก้ |
|---|---|---|
| `docker compose pull` ค้างหรือ timeout | VM ยังไม่ได้ล็อกอินเน็ตมอ | รัน `./cmu_login.sh` ตาม README-Internet-Access.txt |
| เว็บยังเป็นหน้าเก่า | Actions ยัง build ไม่เสร็จ หรือ cache ของ browser | ดูแท็บ Actions แล้ว Ctrl+F5 |
| `git pull` ฟ้อง local changes | แก้ไฟล์ที่ track บน VM ไว้ | `git stash` แล้ว `git pull` (`.env` ไม่เกี่ยว เพราะ gitignore) |
| backend restart วน | env ผิดหรือขาด หรือ migration พัง | `docker compose logs backend --tail 50` |
| `no matching manifest` ตอน pull | image build บนสถาปัตยกรรมที่ไม่ตรงกับ VM | เช็ก `uname -m` ถ้าเป็น `aarch64` ต้องเปิด `platforms: linux/amd64,linux/arm64` ใน workflow |
| `denied` / `unauthorized` ตอน pull | repo บน Docker Hub เป็น private | ตั้งเป็น public หรือ `docker login` บน VM |
| เข้าโดเมนไม่ได้แต่ `curl localhost:6001` ผ่าน | proxy หรือ DNS ของมอ | ไม่เกี่ยวกับโค้ด ติดต่อผู้ดูแลเซิร์ฟเวอร์ |
| Dashboard ขึ้น "เชื่อมต่อ Backend ไม่สำเร็จ" | `PUBLIC_ORIGIN` ไม่ตรงกับ URL ใน browser (มักเป็น http กับ https) | ตั้ง `PUBLIC_ORIGIN=https://se01.cpecmu.com` แล้ว `up -d --force-recreate` |
| ล็อกอิน Google ไม่ได้ (`redirect_uri_mismatch`) | ยังไม่ได้เพิ่ม redirect URI ใน Google Cloud Console | เพิ่ม `https://se01.cpecmu.com/api/auth/google/callback` |

## คำสั่งที่ใช้บ่อย

```bash
docker compose ps                         # สถานะ
docker compose logs -f backend            # ดู log สด (Ctrl+C เพื่อออก)
docker compose logs --tail 50 frontend    # log nginx
docker compose restart backend            # restart (ไม่อ่าน .env ใหม่)
docker compose up -d --force-recreate     # สร้างใหม่ อ่าน .env ใหม่
docker compose down                       # หยุด เก็บข้อมูลไว้
docker compose down -v                    # หยุดและ **ลบข้อมูลฐานข้อมูล** ระวัง
docker image prune -f                     # ลบ image เก่าที่ไม่ใช้แล้ว ประหยัดพื้นที่
```
