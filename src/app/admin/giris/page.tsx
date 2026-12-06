import { AdminLoginForm } from '@/components/admin/login-form';
export default function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <p className="label text-accent">ZIKKIM</p>
        <h1 className="display mt-2 text-5xl">YÖNETİM</h1>
        <div className="mt-8"><AdminLoginForm /></div>
      </div>
    </div>
  );
}
