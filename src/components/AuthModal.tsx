import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (email: string, password: string) => { ok: boolean; message?: string };
  onRegister: (nama: string, email: string, password: string) => { ok: boolean; message?: string };
}

const ADMIN_DEFAULT_EMAIL = 'admin@ocongkustore.id';
const ADMIN_DEFAULT_PASS = 'admin123';

export function AuthModal({ isOpen, onClose, onLogin, onRegister }: AuthModalProps) {
  const [roleTab, setRoleTab] = useState<'admin' | 'member'>('admin');
  const [memberMode, setMemberMode] = useState<'login' | 'register'>('login');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState(ADMIN_DEFAULT_EMAIL);
  const [password, setPassword] = useState(ADMIN_DEFAULT_PASS);
  const [error, setError] = useState('');

  // Reset cleanly whenever modal opens: Admin pre-filled, Member empty
  useEffect(() => {
    if (isOpen) {
      setError('');
      setRoleTab('admin');
      setMemberMode('login');
      setNama('');
      setEmail(ADMIN_DEFAULT_EMAIL);
      setPassword(ADMIN_DEFAULT_PASS);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const switchRoleTab = (next: 'admin' | 'member') => {
    setRoleTab(next);
    setError('');
    setMemberMode('login');
    if (next === 'admin') {
      setEmail(ADMIN_DEFAULT_EMAIL);
      setPassword(ADMIN_DEFAULT_PASS);
    } else {
      setNama('');
      setEmail('');
      setPassword('');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (roleTab === 'admin' || memberMode === 'login') {
      const res = onLogin(email.trim(), password);
      if (!res.ok) {
        setError(res.message ?? 'Email atau password salah.');
        return;
      }
      onClose();
    } else {
      if (password.length < 6) {
        setError('Password minimal 6 karakter.');
        return;
      }
      const res = onRegister(nama.trim(), email.trim(), password);
      if (!res.ok) {
        setError(res.message ?? 'Registrasi gagal.');
        return;
      }
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Masuk Akun"
        className="relative z-10 w-full max-w-md border border-neutral-200 bg-white p-7 text-[#0a0a0a] shadow-2xl dark:border-neutral-800 dark:bg-[#141416] dark:text-[#f4f4f1] sm:p-8"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 pb-4 dark:border-neutral-800">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.14em]">
            {roleTab === 'admin'
              ? 'Masuk Dashboard Admin'
              : memberMode === 'login'
              ? 'Masuk Akun Member'
              : 'Daftar Akun Member'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="text-neutral-500 hover:text-[#0a0a0a] dark:text-neutral-400 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Role Switcher: Admin (pre-filled) vs Member/Pengunjung (empty) */}
        <div className="mt-5 grid grid-cols-2 border border-neutral-200 p-1 dark:border-neutral-800 dark:bg-[#0e0e0f]">
          <button
            type="button"
            onClick={() => switchRoleTab('admin')}
            className={`py-2 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
              roleTab === 'admin'
                ? 'bg-[#0a0a0a] text-white dark:bg-[#f4f4f1] dark:text-[#0a0a0a]'
                : 'text-neutral-600 hover:text-[#0a0a0a] dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => switchRoleTab('member')}
            className={`py-2 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
              roleTab === 'member'
                ? 'bg-[#0a0a0a] text-white dark:bg-[#f4f4f1] dark:text-[#0a0a0a]'
                : 'text-neutral-600 hover:text-[#0a0a0a] dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            Member / Pengunjung
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {roleTab === 'member' && memberMode === 'register' && (
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em]">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={roleTab === 'admin' ? ADMIN_DEFAULT_EMAIL : 'nama@email.com'}
              className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={roleTab === 'admin' ? '••••••••' : 'Masukkan password'}
              className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none dark:border-neutral-700 dark:bg-[#0e0e0f] dark:text-[#f4f4f1] dark:focus:border-[#f4f4f1]"
            />
          </div>

          {roleTab === 'admin' && (
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Email dan password admin sudah terisi otomatis, langsung klik tombol di bawah untuk masuk.
            </p>
          )}

          {error && <p className="text-xs text-red-700 dark:text-red-400">{error}</p>}

          <button
            type="submit"
            className="w-full bg-[#0a0a0a] py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-85 dark:bg-[#f4f4f1] dark:text-[#0a0a0a] cursor-pointer"
          >
            {roleTab === 'admin'
              ? 'Masuk ke Dashboard Admin'
              : memberMode === 'login'
              ? 'Masuk'
              : 'Daftar Sekarang'}
          </button>
        </form>

        {roleTab === 'member' && (
          <div className="mt-5 text-center text-xs text-neutral-600 dark:text-neutral-400">
            {memberMode === 'login' ? (
              <>
                Belum punya akun member?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMemberMode('register');
                    setError('');
                  }}
                  className="font-semibold text-[#0a0a0a] underline underline-offset-4 dark:text-[#f4f4f1] cursor-pointer"
                >
                  Daftar di sini
                </button>
              </>
            ) : (
              <>
                Sudah punya akun member?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMemberMode('login');
                    setError('');
                  }}
                  className="font-semibold text-[#0a0a0a] underline underline-offset-4 dark:text-[#f4f4f1] cursor-pointer"
                >
                  Masuk
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
