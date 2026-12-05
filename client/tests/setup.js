// Runs before every test file (see "test.setupFiles" in vite.config.js).
import '@testing-library/jest-dom/vitest'; // adds toBeInTheDocument(), toHaveTextContent(), ...

afterEach(() => {
  localStorage.clear(); // start every test signed out
  vi.clearAllMocks();
});
