import { render, screen } from '@testing-library/react';
import App from './App';

test('renders blog home page', () => {
  render(<App />);
  const linkElement = screen.getByRole('heading', { name: /welcome to my blog/i });
  expect(linkElement).toBeInTheDocument();
});
