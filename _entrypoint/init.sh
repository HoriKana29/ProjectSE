#!/bin/bash
set -e

# ------------------------------------------------------------------
# สคริปต์นี้ถูกรันโดย postgres image "ครั้งเดียว" ตอนที่ data volume
# ยังว่างเปล่าเท่านั้น ถ้าแก้ไฟล์นี้แล้วอยากให้มีผล ต้องลบ volume ทิ้งก่อน:
#   docker compose down -v
#
# หน้าที่: สร้าง user สำหรับแอป แยกจาก superuser ของ postgres
# แล้วถอนสิทธิ์ของ role public ออก เพื่อไม่ให้ใครก็ได้ต่อเข้าฐานข้อมูล
#
# สำคัญสำหรับคนใช้ Windows: ไฟล์นี้ต้องบันทึกด้วย line ending แบบ LF
# ถ้าเป็น CRLF จะขึ้น error "no such file or directory" หรือ "\r: command not found"
# ------------------------------------------------------------------

echo "---------------------------------------------"
echo "Setting up PostgreSQL database: $POSTGRES_DB"
echo "Creating application user: $POSTGRES_APP_USER"
echo "---------------------------------------------"

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    REVOKE CONNECT ON DATABASE $POSTGRES_DB FROM public;
    REVOKE ALL ON SCHEMA public FROM PUBLIC;
    CREATE USER $POSTGRES_APP_USER WITH PASSWORD '$POSTGRES_APP_PASSWORD';
    GRANT ALL ON DATABASE $POSTGRES_DB TO $POSTGRES_APP_USER;
    GRANT ALL ON SCHEMA public TO $POSTGRES_APP_USER;
EOSQL

echo "Done. Application user is ready."
