import { act, renderHook } from '@testing-library/react';
import useAppNavigation from './useAppNavigation';

test('tracks the active page for long-lived consumers', () => {
  const { result } = renderHook(() => useAppNavigation());

  expect(result.current.activePage).toBe('dashboard');
  expect(result.current.activePageRef.current).toBe('dashboard');

  act(() => result.current.setActivePage('notifications'));

  expect(result.current.activePage).toBe('notifications');
  expect(result.current.activePageRef.current).toBe('notifications');
});

test('controls desktop collapse and mobile sidebar visibility independently', () => {
  const { result } = renderHook(() => useAppNavigation());

  act(() => result.current.toggleSidebarCollapsed());
  act(() => result.current.openMobileSidebar());

  expect(result.current.sidebarCollapsed).toBe(true);
  expect(result.current.mobileSidebarOpen).toBe(true);

  act(() => result.current.closeMobileSidebar());

  expect(result.current.sidebarCollapsed).toBe(true);
  expect(result.current.mobileSidebarOpen).toBe(false);
});
