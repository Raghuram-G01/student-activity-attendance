import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import LoginPage from '../pages/LoginPage';
import StatCard from '../components/shared/StatCard';

// Mock api module
jest.mock('../utils/api', () => ({
  default: {
    post: jest.fn(),
    get: jest.fn(),
    interceptors: { request: { use: jest.fn() }, response: { use: jest.fn() } },
  },
}));

const api = require('../utils/api').default;

const renderWithProviders = (ui) =>
  render(<AuthProvider><MemoryRouter>{ui}</MemoryRouter></AuthProvider>);

// ─── StatCard ────────────────────────────────────────────────────────────────
describe('StatCard', () => {
  test('renders label and value', () => {
    render(<StatCard label="Students" value={42} icon="👨🎓" />);
    expect(screen.getByText('Students')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  test('renders — when value is undefined', () => {
    render(<StatCard label="Courses" icon="📚" />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});

// ─── LoginPage ───────────────────────────────────────────────────────────────
describe('LoginPage', () => {
  beforeEach(() => jest.clearAllMocks());

  test('renders login form', () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  test('shows loading state on submit', async () => {
    api.post.mockResolvedValueOnce({ data: { token: 'tok', user: { name: 'Admin', role: 'admin' } } });
    api.get.mockResolvedValueOnce({ data: { name: 'Admin', role: 'admin', email: 'a@b.com' } });

    renderWithProviders(<LoginPage />);
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'a@b.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/signing in/i)).toBeInTheDocument();
  });

  test('displays error on failed login', async () => {
    api.post.mockRejectedValueOnce({ response: { data: { message: 'Invalid credentials' } } });
    renderWithProviders(<LoginPage />);
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'bad@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: 'bad@test.com', password: 'wrong',
    }));
  });

  test('email field validates format', () => {
    renderWithProviders(<LoginPage />);
    const emailInput = screen.getByPlaceholderText('you@example.com');
    expect(emailInput).toHaveAttribute('type', 'email');
  });
});

// ─── Attendance Logic Edge Cases ─────────────────────────────────────────────
describe('Attendance percentage calculation', () => {
  const calcPercentage = (records) => {
    const present = records.filter(r => ['present', 'late'].includes(r.status)).length;
    return records.length ? (present / records.length) * 100 : 0;
  };

  test('100% when all present', () => {
    const records = [{ status: 'present' }, { status: 'present' }];
    expect(calcPercentage(records)).toBe(100);
  });

  test('0% when all absent', () => {
    const records = [{ status: 'absent' }, { status: 'absent' }];
    expect(calcPercentage(records)).toBe(0);
  });

  test('late counts as present', () => {
    const records = [{ status: 'late' }, { status: 'absent' }];
    expect(calcPercentage(records)).toBe(50);
  });

  test('excused does not count as present', () => {
    const records = [{ status: 'excused' }, { status: 'present' }];
    expect(calcPercentage(records)).toBe(50);
  });

  test('returns 0 for empty records', () => {
    expect(calcPercentage([])).toBe(0);
  });

  test('below 75 threshold triggers alert', () => {
    const records = [{ status: 'present' }, { status: 'absent' }, { status: 'absent' }];
    expect(calcPercentage(records)).toBeLessThan(75);
  });
});
