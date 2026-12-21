# ProjectSE

## Installation & Setup Guide

คู่มือการติดตั้งและเริ่มต้นใช้งานโปรเจกต์ ProjectSE สำหรับการพัฒนา Backend และ Frontend

## Prerequisites

ติดตั้งโปรแกรมต่อไปนี้ก่อนเริ่มต้นใช้งาน

- **Node.js v26.14.0**
  - Download: https://nodejs.org/en/download/archive/v26.14.0
  - npm จะถูกติดตั้งมาพร้อมกับ Node.js

ตรวจสอบการติดตั้ง:

```bash
node -v
npm -v
```

---

## 1. Backend Setup

### Step 1: เข้าโฟลเดอร์ Backend

```bash
cd backend
```

### Step 2: ติดตั้ง Dependencies

```bash
npm ci
```

### Step 3: ตั้งค่า Environment Variables

สร้างไฟล์ `.env` ภายในโฟลเดอร์ `backend`

```text
backend/
├── .env
├── package.json
└── ...
```

กำหนดค่า Environment Variables ตามการตั้งค่าของโปรเจกต์ ซึ่งแปะไว้ที่ Discord #งาน

### Step 4: Generate Prisma Client

```bash
npx prisma generate
```

### Step 5: Validate Prisma Schema

```bash
npx prisma validate
```

### Step 6: ตรวจสอบ Migration Status

```bash
npx prisma migrate status
```

### Step 7: ตรวจสอบโค้ด

```bash
npm run check
```

### Step 8: เริ่มต้น Backend Server

```bash
npm run dev
```

เมื่อเริ่มต้นสำเร็จ Backend Server จะทำงานตามการตั้งค่าภายในโปรเจกต์

---

## 2. Frontend Setup

เปิด Terminal ใหม่ โดยไม่ต้องปิด Backend Server

### Step 1: เข้าโฟลเดอร์ Frontend

```bash
cd frontend
```

### Step 2: ติดตั้ง Dependencies

```bash
npm ci
```

### Step 3: เริ่มต้น Frontend Development Server

```bash
npm run dev
```

เปิด URL ที่แสดงใน Terminal เพื่อเข้าใช้งาน Frontend

---

## 3. Project Structure

```text
ProjectSE/
│
├── backend/
│   ├── .env
│   ├── package.json
│   └── ...
│
├── frontend/
│   ├── package.json
│   └── ...
│
└── README.md
```

---

## 4. Quick Start

คำสั่งสำหรับเริ่มต้นใช้งานโปรเจกต์หลังจากติดตั้งเรียบร้อยแล้ว

**Terminal 1 — Backend**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend**

```bash
cd frontend
npm run dev
```

**หมายเหตุ:** ต้องเปิด Backend และ Frontend แยกกันคนละ Terminal เพื่อให้ทั้งสองส่วนทำงานพร้อมกัน
