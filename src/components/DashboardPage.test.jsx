import { vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import DashboardPage from './DashboardPage';

test('shows room loading errors while keeping the last available room data visible', () => {
  const rooms = [{
    room: '201',
    stateName: 'Có khách',
    mainStatus: true,
    subStatus: false,
  }];

  render(
    <DashboardPage
      rooms={rooms}
      floors={{ 2: rooms }}
      canControlMainRelay
      onToggleMain={vi.fn()}
      onToggleSub={vi.fn()}
      onRefresh={vi.fn()}
      roomsLoadError="Backend unavailable"
    />
  );

  expect(screen.getByRole('alert')).toHaveTextContent('Backend unavailable');
  expect(screen.getByRole('heading', { name: '201' })).toBeVisible();
});

test('uses the header and sidebar background around the room cards', () => {
  const rooms = [{
    room: '201',
    stateName: 'Có khách',
    mainStatus: true,
    subStatus: false,
  }];

  render(
    <DashboardPage
      rooms={rooms}
      floors={{ 2: rooms }}
      canControlMainRelay
      onToggleMain={vi.fn()}
      onToggleSub={vi.fn()}
      onRefresh={vi.fn()}
    />
  );

  const dashboard = screen.getByRole('heading', { name: 'Sơ đồ' }).parentElement.parentElement;
  expect(dashboard).toHaveClass('bg-white');
});

test('shows a reload animation and success feedback when refresh completes', async () => {
  const rooms = [{
    room: '201',
    stateName: 'Có khách',
    mainStatus: true,
    subStatus: false,
  }];
  let resolveRefresh;
  const onRefresh = vi.fn(() => new Promise((resolve) => {
    resolveRefresh = resolve;
  }));

  render(
    <DashboardPage
      rooms={rooms}
      floors={{ 2: rooms }}
      canControlMainRelay
      onToggleMain={vi.fn()}
      onToggleSub={vi.fn()}
      onRefresh={onRefresh}
    />
  );

  const refreshButton = screen.getByRole('button', { name: 'Làm mới dữ liệu phòng' });
  fireEvent.click(refreshButton);

  expect(onRefresh).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', { name: 'Đang làm mới dữ liệu phòng' })).toHaveAttribute('aria-busy', 'true');
  expect(screen.getByTestId('refresh-icon')).toHaveClass('animate-spin');

  resolveRefresh(true);

  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'Đã làm mới dữ liệu phòng' })).toBeVisible();
  });
});
