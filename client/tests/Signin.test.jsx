// Unit test of the Sign In page. The API call (axios) is mocked, so no server is needed.
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import Signin from '../lib/Signin.jsx';

vi.mock('axios', () => ({ default: { post: vi.fn() } }));

function renderSignin() {
  render(
    <MemoryRouter initialEntries={['/signin']}>
      <Routes>
        <Route path="/signin" element={<Signin />} />
        <Route path="/" element={<p>Home page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

function typeLogin(email, password) {
  fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
}

describe('Sign In page', () => {
  test('saves the login and goes to Home after a successful sign-in', async () => {
    axios.post.mockResolvedValue({
      data: { _id: 'u1', name: 'Apple', email: 'apple@example.com', token: 'test-token' }
    });
    renderSignin();

    typeLogin('apple@example.com', 'test-password');

    expect(await screen.findByText('Home page')).toBeInTheDocument();
    expect(axios.post).toHaveBeenCalledWith('/api/auth/login', {
      email: 'apple@example.com',
      password: 'test-password'
    });
    expect(JSON.parse(localStorage.getItem('jwt'))).toBe('test-token');
    expect(JSON.parse(localStorage.getItem('user')).name).toBe('Apple');
  });

  test('shows the server message when the password is wrong', async () => {
    axios.post.mockRejectedValue({ response: { data: { message: 'Invalid email or password' } } });
    renderSignin();

    typeLogin('apple@example.com', 'wrong-password');

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
    expect(localStorage.getItem('jwt')).toBeNull();
  });
});
