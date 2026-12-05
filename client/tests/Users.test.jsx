// Unit test of the Users page. The API call (axios) is mocked.
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import Users from '../user/Users.jsx';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));

function renderUsers() {
  render(
    <MemoryRouter initialEntries={['/users']}>
      <Routes>
        <Route path="/users" element={<Users />} />
        <Route path="/signin" element={<p>Sign In page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('Users page', () => {
  test('lists every user name for a signed-in user', async () => {
    localStorage.setItem('jwt', JSON.stringify('test-token'));
    axios.get.mockResolvedValue({
      data: [
        { _id: '1', name: 'Apple', createdAt: '2026-12-01T12:00:00Z' },
        { _id: '2', name: 'Banana', createdAt: '2026-12-02T12:00:00Z' }
      ]
    });
    renderUsers();

    expect(await screen.findByText('Apple')).toBeInTheDocument();
    expect(screen.getByText('Banana')).toBeInTheDocument();
    expect(axios.get).toHaveBeenCalledWith('/api/users', {
      headers: { Authorization: 'Bearer test-token' }
    });
  });

  test('sends a signed-out visitor to the Sign In page', async () => {
    renderUsers();

    expect(await screen.findByText('Sign In page')).toBeInTheDocument();
    expect(axios.get).not.toHaveBeenCalled();
  });
});
