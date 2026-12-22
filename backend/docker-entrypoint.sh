#!/bin/bash
# pipefail จำเป็น เพราะไม่งั้น exit code ของ pipe จะเป็นของ tee
# ทำให้ migrate ที่ล้มเหลวถูกมองว่าสำเร็จ
set -eo pipefail

# ไฟล์นี้ต้องบันทึกด้วย line ending แบบ LF เท่านั้น

mkdir -p /app/logs

echo "[entrypoint] waiting-free start: db healthcheck ผ่านแล้วตั้งแต่ก่อน container นี้ถูกรัน"
echo "[entrypoint] running prisma migrate deploy ..."

# รัน migration ให้จบ "ก่อน" สตาร์ต Express
# ถ้าปล่อยให้ migrate วิ่งคู่กับ server จะมีช่วงที่ตาราง session ยังไม่มี
# แล้ว connect-pg-simple (createTableIfMissing: false) จะพังทุก request ในช่วงนั้น
npx prisma migrate deploy 2>&1 \
  | awk '{ print strftime("[%Y-%m-%d %H:%M:%S]"), $0; fflush(); }' \
  | tee -a /app/logs/migration.log

echo "[entrypoint] migration finished, starting backend ..."

exec "$@"
