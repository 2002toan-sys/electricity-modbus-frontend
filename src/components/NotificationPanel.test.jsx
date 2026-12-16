import { vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import NotificationPanel from './NotificationPanel';

const notifications = [
  {
    id: 1,
    message: 'ĐÓNG ĐIỆN | 201',
    room: '201',
    stateName: 'Trống',
    timestamp: '2026-12-15T10:00:00.000Z',
    read: false,
  },
];

test('uses a keyboard-operable notification row', () => {
  const onMarkAsRead = vi.fn();
  render(
    <NotificationPanel
      notifications={notifications}
      onMarkAsRead={onMarkAsRead}
      onClearAll={vi.fn()}
    />
  );

  fireEvent.click(screen.getByRole('button', { name: /Đánh dấu đã đọc: ĐÓNG ĐIỆN/ }));
  expect(onMarkAsRead).toHaveBeenCalledWith(1);
});

test('confirms before clearing all notifications', () => {
  const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
  const onClearAll = vi.fn();
  render(
    <NotificationPanel
      notifications={notifications}
      onMarkAsRead={vi.fn()}
      onClearAll={onClearAll}
    />
  );

  fireEvent.click(screen.getByRole('button', { name: 'Xóa tất cả' }));

  expect(confirmSpy).toHaveBeenCalled();
  expect(onClearAll).toHaveBeenCalled();
});
