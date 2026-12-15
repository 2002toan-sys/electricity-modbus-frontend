import React, { useState, useEffect } from 'react';
import { AlertCircle, Building2, Eye, EyeOff, Loader2, Lock, PowerIcon, User } from 'lucide-react';
import api from './services/api';
import { apiBase } from './config/runtime';
import PwaInstallButton from './components/PwaInstallButton';

const API_BASE = apiBase;
const AUTH_BASE = `${API_BASE.replace(/\/api\/?$/, '')}/api/auth`;

function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberUsername, setRememberUsername] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    // Migrate previously saved credentials to username only.
    const saved = localStorage.getItem('savedCredentials');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.u) {
          setUsername(parsed.u);
          setRememberUsername(true);
        }
      } catch (e) {
        // Not JSON or just a string
        if (saved && !saved.startsWith('{')) {
          setUsername(saved);
          setRememberUsername(true);
        }
      }
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${AUTH_BASE}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Protection': '1',
        },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Đăng nhập thất bại');
      if (!data.accessToken || !data.user?.username || !data.user?.role) {
        throw new Error('Backend trả về dữ liệu đăng nhập không hợp lệ.');
      }

      if (rememberUsername) {
        // Only save username to avoid XSS stealing password
        localStorage.setItem('savedCredentials', username);
      } else {
        localStorage.removeItem('savedCredentials');
      }

      api.setAccessToken(data.accessToken);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLoginSuccess(data.user);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PwaInstallButton />
      <a
        href="#login-main"
        className="login-skip-link"
      >
        Bỏ qua đến form đăng nhập
      </a>
      <main id="login-main" className="min-h-dvh bg-[var(--login-paper)] text-[var(--login-ink)]">
      <div className="grid min-h-dvh lg:grid-cols-[minmax(18rem,0.84fr)_minmax(32rem,1.16fr)]">
        <section
          className="login-brand-panel relative hidden overflow-hidden bg-[var(--login-ink)] px-6 py-7 text-white sm:px-10 lg:flex lg:min-h-dvh lg:flex-col lg:justify-between lg:px-12 lg:py-10 xl:px-16"
        >
          <div aria-hidden="true" className="login-grid-pattern absolute inset-0 opacity-40" />

          <div className="relative flex items-center gap-3 login-brand-enter">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/10">
              <Building2 aria-hidden="true" className="h-5 w-5 text-blue-300" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Viet Phuong Center Hotel</p>
              <p className="mt-0.5 text-xs text-slate-400">Cổng quản trị</p>
            </div>
          </div>

          <div className="relative mt-14 max-w-xl lg:mt-0 login-brand-enter login-brand-enter-delay">
            <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--login-accent)] shadow-lg shadow-black/20">
              <PowerIcon aria-hidden="true" className="h-8 w-8 text-white" />
            </div>
            <p className="text-sm font-medium text-blue-300">Hệ thống điều khiển điện</p>
            <p className="mt-4 text-5xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
              Điều khiển<br />
              <span className="text-[var(--login-accent)]">điện</span>
            </p>
            <p className="mt-6 max-w-sm text-base leading-7 text-slate-300">
              Truy cập cổng quản trị để điều khiển hệ thống phòng.
            </p>
          </div>

          <p className="relative mt-10 text-xs text-slate-400 lg:mt-0">Viet Phuong Center Hotel</p>
        </section>

        <section className="login-form-panel flex min-h-dvh items-center justify-center px-5 py-6 sm:px-8 sm:py-10 lg:px-12 xl:px-16">
          <div className="w-full max-w-[27rem] login-form-enter">
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--login-ink)] text-white">
                <Building2 aria-hidden="true" className="h-5 w-5 text-blue-300" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Viet Phuong Center Hotel</p>
                <p className="mt-0.5 text-xs text-slate-600">Cổng quản trị</p>
              </div>
            </div>

            <div className="mb-6 border-l-4 border-[var(--login-accent)] pl-5 sm:mb-8">
              <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--login-ink)] sm:text-4xl">
                Đăng nhập
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Nhập tài khoản quản trị để tiếp tục.
              </p>
            </div>

            {error && (
              <div
                id="login-error"
                role="alert"
                className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
              >
                <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} aria-busy={loading} className="space-y-4 sm:space-y-5">
              <div>
                <label htmlFor="username" className="mb-2 block text-sm font-semibold text-slate-700">
                  Tên đăng nhập
                </label>
                <div className="relative">
                  <User aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Nhập tên đăng nhập…"
                    aria-describedby={error ? 'login-error' : undefined}
                    aria-invalid={error ? true : undefined}
                    className="h-12 w-full rounded-lg border border-slate-300 bg-white pl-11 pr-4 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu…"
                    aria-describedby={error ? 'login-error' : undefined}
                    aria-invalid={error ? true : undefined}
                    className="h-12 w-full rounded-lg border border-slate-300 bg-white pl-11 pr-14 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="login-password-icon absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    aria-pressed={showPassword}
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff aria-hidden="true" className="h-5 w-5" /> : <Eye aria-hidden="true" className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <label htmlFor="remember-me" className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-slate-600">
                <input
                  id="remember-me"
                  name="remember-username"
                  type="checkbox"
                  checked={rememberUsername}
                  onChange={(e) => setRememberUsername(e.target.checked)}
                  className="h-6 w-6 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed"
                  disabled={loading}
                />
                Ghi nhớ tên đăng nhập
              </label>

              <button
                type="submit"
                disabled={loading}
                className="login-submit flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--login-accent)] px-4 text-sm font-bold text-white shadow-sm hover:bg-blue-700 active:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {loading ? (
                  <>
                    <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />
                    Đang đăng nhập…
                  </>
                ) : (
                  'Đăng nhập'
                )}
              </button>
            </form>
          </div>
        </section>
      </div>
      </main>
    </>
  );
}

export default Login;
