import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="section not-found">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link className="btn btn-primary" to="/">
        Back to Expenses
      </Link>
    </section>
  );
}
