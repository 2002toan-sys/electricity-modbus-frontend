import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import Login from './Login';

vi.mock('./services/api', () => ({
  __esModule: true,
  default: {
    setAccessToken: vi.fn(),
  },
}));

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

test('renders a labeled login form and toggles password visibility', () => {
  render(<Login onLoginSuccess={vi.fn()} />);

  expect(screen.getByRole('heading', { name: 'Đăng nhập' })).toBeVisible();
  expect(screen.getByLabelText('Tên đăng nhập')).toBeEnabled();
  expect(screen.getByLabelText('Mật khẩu')).toHaveAttribute('type', 'password');

  fireEvent.click(screen.getByRole('button', { name: 'Hiện mật khẩu' }));
  expect(screen.getByLabelText('Mật khẩu')).toHaveAttribute('type', 'text');
});

test('submits credentials and remembers only the username', async () => {
  const onLoginSuccess = vi.fn();
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: vi.fn().mockResolvedValue({
      accessToken: 'test-token',
      user: { username: 'admin', role: 'admin' },
    }),
  });

  render(<Login onLoginSuccess={onLoginSuccess} />);

  fireEvent.change(screen.getByLabelText('Tên đăng nhập'), { target: { value: 'admin' } });
  fireEvent.change(screen.getByLabelText('Mật khẩu'), { target: { value: 'secret' } });
  fireEvent.click(screen.getByLabelText('Ghi nhớ tên đăng nhập'));
  fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

  await waitFor(() => expect(onLoginSuccess).toHaveBeenCalledWith({ username: 'admin', role: 'admin' }));
  expect(localStorage.getItem('savedCredentials')).toBe('admin');
  expect(fetchMock).toHaveBeenCalledWith(
    expect.stringContaining('/api/auth/login'),
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ username: 'admin', password: 'secret' }),
    }),
  );
});
