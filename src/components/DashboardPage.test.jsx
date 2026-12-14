import { vi } from 'vitest';
import { render, screen } from '@testing-library/react';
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
