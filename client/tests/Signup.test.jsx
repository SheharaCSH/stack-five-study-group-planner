// Unit test of the Sign Up page. The API call (axios) is mocked, so no account is created.
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import Signup from '../user/Signup.jsx';

vi.mock('axios', () => ({ default: { post: vi.fn() } }));

function fillAndSubmit(name, email, password) {
  render(
    <MemoryRouter>
      <Signup />
    </MemoryRouter>
  );
  fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: name } });
  fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));
}

describe('Sign Up page', () => {
  test('sends the form and shows the New Account message', async () => {
    axios.post.mockResolvedValue({ data: { _id: 'u1' } });

    fillAndSubmit('Apple', 'apple@example.com', 'test-password');

    expect(await screen.findByText(/New account successfully created/)).toBeInTheDocument();
    expect(axios.post).toHaveBeenCalledWith('/api/auth/register', {
      name: 'Apple',
      email: 'apple@example.com',
      password: 'test-password'
    });
  });

  test('shows the server error for a short password, without the password', async () => {
    axios.post.mockRejectedValue({
      response: { data: { message: 'Password must be at least 6 characters' } }
    });

    fillAndSubmit('Apple', 'apple@example.com', 'abc12');

    expect(await screen.findByText('Password must be at least 6 characters')).toBeInTheDocument();
    expect(screen.queryByText(/abc12/)).not.toBeInTheDocument();
  });
});
