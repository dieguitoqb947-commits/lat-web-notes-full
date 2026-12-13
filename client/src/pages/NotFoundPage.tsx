import { Link } from 'react-router-dom';

import Icon from '../components/Icon/Icon';

function NotFoundPage() {
  return (
    <section className="not-found">
      <h1 className="not-found__title">404</h1>
      <p className="not-found__text">No encontramos esta página.</p>
      <Link className="not-found__link" to="/">
        <Icon name="arrow-left" />
        Volver al inicio
      </Link>
    </section>
  );
}

export default NotFoundPage;
