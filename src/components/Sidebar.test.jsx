import { vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import Sidebar from './Sidebar';

const defaultProps = {
  activePage: 'dashboard',
  onNavigate: vi.fn(),
  connected: true,
  onRefresh: vi.fn(),
  onLogout: vi.fn(),
  user: { username: 'admin', role: 'admin' },
  collapsed: false,
  onToggleCollapse: vi.fn(),
  mobileOpen: false,
  onMobileClose: vi.fn(),
  unreadCount: 0,
};

test('shows the Vietnamese label for the room overview', () => {
  render(<Sidebar {...defaultProps} />);

  expect(screen.getByRole('button', { name: 'Sơ đồ' })).toBeInTheDocument();
});

test('opens the user guide when its navigation item is selected', () => {
  const onNavigate = vi.fn();
  render(<Sidebar {...defaultProps} onNavigate={onNavigate} />);

  fireEvent.click(screen.getByRole('button', { name: 'Hướng dẫn' }));

  expect(onNavigate).toHaveBeenCalledWith('guide');
});

test('shows section links under the guide item and navigates to a selected section', () => {
  const onNavigate = vi.fn();
  render(<Sidebar {...defaultProps} onNavigate={onNavigate} />);

  const guideItem = screen.getByRole('button', { name: 'Hướng dẫn' }).parentElement;
  const sectionNav = guideItem.querySelector('nav[aria-label="Điều hướng hướng dẫn"]');
  const sectionLink = document.querySelector('a[href="#1-2-y-nghia-mau-sac-va-trang-thai-phong"]');

  expect(sectionNav).toBeInTheDocument();
  expect(sectionNav.parentElement).toHaveClass('group-hover:grid-rows-[1fr]');
  expect(sectionNav.parentElement).not.toHaveClass('absolute');
  expect(sectionLink).toHaveTextContent('1.2. Trạng thái phòng');
  fireEvent.click(sectionLink);

  expect(onNavigate).toHaveBeenCalledWith('guide');
  expect(window.location.hash).toBe('#1-2-y-nghia-mau-sac-va-trang-thai-phong');
  window.history.replaceState(null, '', window.location.pathname);
});

test('opens change-password page when profile is clicked', () => {
  const onNavigate = vi.fn();
  render(<Sidebar {...defaultProps} onNavigate={onNavigate} />);

  fireEvent.click(screen.getByRole('button', { name: /admin admin/i }));

  expect(onNavigate).toHaveBeenCalledWith('changePassword');
});

test('closes the mobile sidebar after opening the profile page', () => {
  const onNavigate = vi.fn();
  const onMobileClose = vi.fn();
  render(
    <Sidebar
      {...defaultProps}
      onNavigate={onNavigate}
      mobileOpen
      onMobileClose={onMobileClose}
    />
  );

  fireEvent.click(screen.getAllByRole('button', { name: /admin admin/i })[1]);

  expect(onNavigate).toHaveBeenCalledWith('changePassword');
  expect(onMobileClose).toHaveBeenCalled();
});

test('gives the mobile close control an accessible name', () => {
  const onMobileClose = vi.fn();
  render(<Sidebar {...defaultProps} mobileOpen onMobileClose={onMobileClose} />);

  fireEvent.click(screen.getByRole('button', { name: 'Đóng menu điều hướng' }));
  expect(onMobileClose).toHaveBeenCalled();
});
