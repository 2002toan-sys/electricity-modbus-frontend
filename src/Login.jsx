import React, { useState, useEffect } from 'react';
import { AlertCircle, Building2, Eye, EyeOff, Loader2, Lock, PowerIcon, User } from 'lucide-react';
import api from './services/api';
import { apiBase } from './config/runtime';
import { toVietnameseErrorMessage } from './services/api/shared';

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
      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error('Máy chủ trả về dữ liệu không hợp lệ. Vui lòng thử lại.');
      }
      if (!response.ok) {
        throw new Error(toVietnameseErrorMessage(data.error, 'Tên đăng nhập hoặc mật khẩu không chính xác.'));
      }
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
      setError(toVietnameseErrorMessage(error, 'Không thể đăng nhập. Vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh bg-slate-100 text-slate-900">
      <div className="grid min-h-dvh lg:grid-cols-[minmax(20rem,0.92fr)_minmax(28rem,1.08fr)]">
        <section
          className="relative hidden overflow-hidden lg:flex flex-col justify-between px-12 py-10 text-white xl:px-16"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(15,23,42,.18) 0%, rgba(15,23,42,.28) 48%, rgba(15,23,42,.82) 100%), url('/hotel-interior-candidate.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >

          <div className="relative flex items-center gap-3 login-side-enter">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10">
              <Building2 className="h-5 w-5 text-blue-300" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Viet Phuong Center Hotel</p>
              <p className="mt-0.5 text-xs text-slate-400">Trung tâm điều khiển điện</p>
            </div>
          </div>

          <div className="relative max-w-md login-side-enter login-side-enter-delay-1">
            <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-950/40">
              <PowerIcon className="h-7 w-7 text-white" />
            </div>
            <p className="mb-3 text-sm font-semibold text-blue-300">Điều khiển tập trung</p>
            <h1 className="max-w-md text-4xl font-bold leading-[1.12] tracking-tight xl:text-5xl">
              Quản lý điện<br />từng phòng
            </h1>
            <p className="mt-5 max-w-sm text-base leading-7 text-slate-300">
              Theo dõi sơ đồ phòng và điều khiển relay qua một màn hình duy nhất.
            </p>
          </div>

          <p className="relative text-xs text-slate-500 login-side-enter login-side-enter-delay-2">Hệ thống điều khiển điện phòng khách sạn</p>
        </section>

        <section className="flex min-h-dvh items-center justify-center bg-white px-5 py-8 sm:px-8 lg:bg-slate-50">
          <div className="w-full max-w-[26rem]">
            <div className="mb-8 lg:hidden">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Building2 className="h-5 w-5 text-blue-300" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Viet Phuong Center Hotel</p>
                  <p className="mt-0.5 text-xs text-slate-500">Hệ thống điều khiển điện</p>
                </div>
              </div>
            </div>

            <div className="login-panel-enter rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 lg:border-slate-200/80 lg:p-9">
              <div className="mb-7">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.75rem]">
                  Đăng nhập
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Nhập thông tin tài khoản để tiếp tục.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label htmlFor="username" className="mb-2 block text-sm font-semibold text-slate-700">
                    Tên đăng nhập
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input
                      id="username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Nhập tên đăng nhập"
                      className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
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
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Nhập mật khẩu"
                      className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-12 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                      required
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="login-password-icon absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      aria-pressed={showPassword}
                      disabled={loading}
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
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
                    className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed"
                    disabled={loading}
                  />
                  Ghi nhớ tên đăng nhập
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="login-submit flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white shadow-sm hover:bg-blue-700 active:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-400"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" />
                      Đang đăng nhập...
                    </>
                  ) : (
                    'Đăng nhập'
                  )}
                </button>
              </form>
            </div>

            <p className="mt-5 text-center text-xs text-slate-400 lg:text-slate-500">
              Viet Phuong Center Hotel
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Login;
