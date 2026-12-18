import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import GeneralSettingsPanel from './GeneralSettingsPanel';
import { EMPTY_SETTINGS } from '../constants';

const createProps = (overrides = {}) => ({
  activeTab: 'general',
  settingsError: '',
  loadSettings: vi.fn(),
  settingsLoading: false,
  handleSaveSettings: vi.fn((event) => event.preventDefault()),
  settingsLoaded: true,
  settings: { ...EMPTY_SETTINGS },
  setSettings: vi.fn(),
  restoringRelays: false,
  handleRestoreSavedRelays: vi.fn(),
  testingTelegram: false,
  handleTestTelegram: vi.fn(),
  savingSettings: false,
  ...overrides,
});

describe('GeneralSettingsPanel', () => {
  it('does not render the general settings form for another tab', () => {
    render(<GeneralSettingsPanel {...createProps({ activeTab: 'rooms' })} />);

    expect(screen.queryByText('Chu kỳ đọc PLC (ms)')).not.toBeInTheDocument();
  });

  it('renders the general settings form and delegates submission', () => {
    const props = createProps();
    render(<GeneralSettingsPanel {...props} />);

    expect(screen.getByText('Chu kỳ đọc PLC (ms)')).toBeVisible();
    fireEvent.submit(screen.getByRole('button', { name: 'Lưu cấu hình' }).closest('form'));

    expect(props.handleSaveSettings).toHaveBeenCalledTimes(1);
  });

  it('shows a settings load error and delegates retry', () => {
    const props = createProps({ settingsError: 'Không tải được cấu hình' });
    render(<GeneralSettingsPanel {...props} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Không tải được cấu hình');
    fireEvent.click(screen.getByRole('button', { name: 'Thử tải lại' }));

    expect(props.loadSettings).toHaveBeenCalledTimes(1);
  });
});
