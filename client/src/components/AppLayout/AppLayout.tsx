import { Outlet } from 'react-router-dom';

import Header from '../Header/Header';

function AppLayout() {
  return (
    <div className="app">
      <Header />
      <main className="app__main">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
