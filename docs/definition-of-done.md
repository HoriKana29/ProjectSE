## Definition of Done

**1. Requirements & Acceptance Criteria**

- Acceptance Criteria ของ Issue ผ่านครบทุกข้อ
- มีการทดสอบทั้ง Success Case และ Failure / Edge Case
- ผลลัพธ์ตรงตามความต้องการของ User Story

**2. Code Implementation**

- Code ทำงานได้ตาม Requirement
- ไม่มี Debug Code หรือ Unnecessary Code ที่ไม่เกี่ยวข้อง
- ปฏิบัติตาม Coding Standards ของทีม


**3. Code Review**

- เปิด Pull Request (PR) สำหรับการเปลี่ยนแปลง
- มีสมาชิกทีมตรวจสอบและ Approve ก่อน Merge
- ผู้เขียนสามารถอธิบาย Code ที่ส่งได้

**4. CI Pipeline**

- Build ผ่าน
- Linter ผ่าน
- Automated Tests ผ่าน
- ไม่มี CI Failure ที่ยังไม่ได้แก้ไข

**5. Deployment & Verification**

- Feature ถูก Deploy ไปยัง Staging Environment
- Smoke Test ผ่าน
- สามารถใช้งานร่วมกับ Feature อื่นได้ตามที่กำหนด

**7. Security & Privacy**

- ไม่มี Secrets, Passwords หรือ Credentials ใน Repository
- ไม่มีข้อมูลผู้รับบริการจริงใน Development / Testing
- ตรวจสอบ Authentication และ Authorization ในส่วนที่เกี่ยวข้อง
- ไม่เปิดเผยข้อมูล Case ให้ผู้ไม่มีสิทธิ์เข้าถึง

**8. Issue Completion**

- อัปเดต Issue Status เป็น Done
- เชื่อมโยง PR กับ Issue
- บันทึกผลการทดสอบหรือหลักฐานที่จำเป็น
