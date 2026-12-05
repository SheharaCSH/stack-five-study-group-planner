// Unit test of the Home page (My Groups tab). The group list (axios) is mocked.
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import Home from '../core/Home.jsx';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));

const groups = [
  { _id: 'g1', name: 'JavaScript Study', course: 'COMP229', createdBy: 'u1', members: ['u1'] },
  { _id: 'g2', name: 'Python Study', course: 'COMP237', createdBy: 'u2', members: ['u2', 'u1'] },
  { _id: 'g3', name: 'Java Study', course: 'COMP228', createdBy: 'u2', members: ['u2'] }
];

function renderHome() {
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  );
}

describe('Home page', () => {
  test('asks a signed-out visitor to sign in', async () => {
    axios.get.mockResolvedValue({ data: groups });
    renderHome();

    expect(await screen.findByText('Please sign in to see your study groups.')).toBeInTheDocument();
    expect(screen.queryByText('JavaScript Study')).not.toBeInTheDocument();
  });

  test('My Groups shows only the groups the user created or joined', async () => {
    localStorage.setItem('jwt', JSON.stringify('test-token'));
    localStorage.setItem('user', JSON.stringify({ _id: 'u1', name: 'Apple' }));
    axios.get.mockResolvedValue({ data: groups });
    renderHome();

    expect(await screen.findByText('JavaScript Study')).toBeInTheDocument(); // created by u1
    expect(screen.getByText('Python Study')).toBeInTheDocument(); // u1 joined
    expect(screen.queryByText('Java Study')).not.toBeInTheDocument(); // not u1's group
    expect(screen.getAllByText('Created by you')).toHaveLength(1);
  });
});
