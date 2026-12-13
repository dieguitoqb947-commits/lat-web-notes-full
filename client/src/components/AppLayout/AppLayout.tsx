import { Outlet, useLocation } from 'react-router-dom';

import Header from '../Header/Header';

function AppLayout() {
  const { pathname } = useLocation();
  const isWorkspace = pathname === '/';

  return (
    <div className="app">
      {!isWorkspace && <Header />}
      <main className="app__main">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
