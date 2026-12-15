import { vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import RoomCard from './RoomCard';

test('disables main relay control for non-admin users', () => {
  const onToggleMain = vi.fn();
  render(
    <RoomCard
      room="201"
      stateName="Trống"
      mainStatus={false}
      subStatus={false}
      canControlMain={false}
      onToggleMain={onToggleMain}
      onToggleSub={vi.fn()}
    />
  );

  const mainButton = screen.getByRole('button', { name: /Relay chính phòng 201/ });
  expect(mainButton).toBeDisabled();
  expect(mainButton).toHaveAttribute('title', 'Chỉ quản trị viên được điều khiển relay chính');
  fireEvent.click(mainButton);
  expect(onToggleMain).not.toHaveBeenCalled();
});

test('shows the main relay status at full brightness for non-admin users', () => {
  render(
    <RoomCard
      room="201"
      stateName="Trống"
      mainStatus={true}
      subStatus={false}
      canControlMain={false}
      onToggleMain={vi.fn()}
      onToggleSub={vi.fn()}
    />
  );

  const mainButton = screen.getByRole('button', { name: /Relay chính phòng 201/ });
  expect(mainButton).toHaveClass('bg-white/60', 'shadow-white/70');
  expect(mainButton.querySelector('svg')).toHaveClass('animate-pulse');
  expect(mainButton).not.toHaveClass('opacity-70');
});

test('uses the latest observed relay state after a pending control fails', async () => {
  let rejectToggle;
  const onToggleMain = vi.fn(() => new Promise((resolve, reject) => {
    rejectToggle = reject;
  }));
  const { rerender } = render(
    <RoomCard
      room="201"
      stateName="Trống"
      mainStatus={false}
      subStatus={false}
      onToggleMain={onToggleMain}
      onToggleSub={vi.fn()}
    />
  );

  const mainButton = screen.getByRole('button', { name: /Relay chính phòng 201/ });
  fireEvent.click(mainButton);
  expect(mainButton).toBeDisabled();
  expect(mainButton).toHaveClass('bg-white/60');

  rerender(
    <RoomCard
      room="201"
      stateName="Trống"
      mainStatus={true}
      subStatus={false}
      onToggleMain={onToggleMain}
      onToggleSub={vi.fn()}
    />
  );
  await act(async () => {
    rejectToggle(new Error('PLC command failed'));
  });

  await waitFor(() => expect(mainButton).not.toBeDisabled());
  expect(mainButton).toHaveClass('bg-white/60');
  expect(mainButton.querySelector('svg')).toHaveClass('animate-pulse');
});
