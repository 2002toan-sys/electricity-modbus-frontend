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

test('refreshes room data and prevents duplicate refreshes', async () => {
  let resolveRefresh;
  const onRefresh = vi.fn(() => new Promise((resolve) => {
    resolveRefresh = resolve;
  }));
  render(
    <DashboardPage
      rooms={[]}
      floors={{}}
      canControlMainRelay
      onToggleMain={vi.fn()}
      onToggleSub={vi.fn()}
      onRefresh={onRefresh}
    />
  );

  const refreshButton = screen.getByRole('button', { name: 'Làm mới dữ liệu phòng' });
  fireEvent.click(refreshButton);

  expect(onRefresh).toHaveBeenCalledOnce();
  expect(refreshButton).toBeDisabled();
  expect(refreshButton).toHaveAttribute('aria-busy', 'true');
  expect(screen.getByText('Đang làm mới…')).toBeVisible();

  fireEvent.click(refreshButton);
  expect(onRefresh).toHaveBeenCalledOnce();

  resolveRefresh();
  await waitFor(() => expect(refreshButton).not.toBeDisabled());
});
