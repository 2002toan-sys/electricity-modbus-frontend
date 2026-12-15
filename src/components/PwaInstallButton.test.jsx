import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import PwaInstallButton from './PwaInstallButton';

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false });
});

test('opens the browser install prompt when the user selects the install button', async () => {
  const prompt = vi.fn().mockResolvedValue(undefined);
  const installEvent = new Event('beforeinstallprompt', { cancelable: true });
  Object.assign(installEvent, {
    prompt,
    userChoice: Promise.resolve({ outcome: 'accepted' }),
  });

  render(<PwaInstallButton />);

  act(() => {
    window.dispatchEvent(installEvent);
  });

  const installButton = await screen.findByRole('button', { name: 'Cài đặt ứng dụng' });
  expect(installEvent.defaultPrevented).toBe(true);

  fireEvent.click(installButton);

  await waitFor(() => expect(prompt).toHaveBeenCalledTimes(1));
  await waitFor(() => {
    expect(screen.queryByRole('button', { name: 'Cài đặt ứng dụng' })).not.toBeInTheDocument();
  });
});

test('keeps the install button available if the browser dismisses the prompt', async () => {
  const prompt = vi.fn().mockResolvedValue(undefined);
  const installEvent = new Event('beforeinstallprompt', { cancelable: true });
  Object.assign(installEvent, {
    prompt,
    userChoice: Promise.resolve({ outcome: 'dismissed' }),
  });

  render(<PwaInstallButton />);

  act(() => {
    window.dispatchEvent(installEvent);
  });

  fireEvent.click(await screen.findByRole('button', { name: 'Cài đặt ứng dụng' }));

  await waitFor(() => expect(prompt).toHaveBeenCalledTimes(1));
  expect(await screen.findByRole('button', { name: 'Cài đặt ứng dụng' })).toBeInTheDocument();
});
