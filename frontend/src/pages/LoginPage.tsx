type LoginPageProps = {
  onLogin: () => void;
};

export default function LoginPage({ onLogin }: LoginPageProps) {
  return (
    <main>
      <h1>เข้าสู่ระบบ</h1>
      <button onClick={onLogin}>เข้าสู่ระบบทดสอบ</button>
    </main>
  );
}