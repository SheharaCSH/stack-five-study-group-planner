// Unit test of the Menu (navigation bar).
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Menu from '../core/Menu.jsx';

// Save a login the same way the Sign In page does.
function signIn() {
  localStorage.setItem('jwt', JSON.stringify('test-token'));
  localStorage.setItem('user', JSON.stringify({ _id: 'u1', name: 'Apple' }));
}

function renderMenu() {
  render(
    <MemoryRouter>
      <Menu />
    </MemoryRouter>
  );
}

describe('Menu', () => {
  test('a signed-out visitor sees Home, My Profile and Sign In', () => {
    renderMenu();

    expect(screen.getByRole('button', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'My Profile' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Users' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sign Out' })).not.toBeInTheDocument();
  });

  test('a signed-in user sees Users, My Profile and Sign Out', () => {
    signIn();
    renderMenu();

    expect(screen.getByRole('button', { name: 'Users' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'My Profile' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign Out' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sign In' })).not.toBeInTheDocument();
  });

  test('Sign Out removes the saved login', () => {
    signIn();
    renderMenu();

    fireEvent.click(screen.getByRole('button', { name: 'Sign Out' }));

    expect(localStorage.getItem('jwt')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });
});
