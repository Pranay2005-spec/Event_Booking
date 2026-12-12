import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export const Layout = () => (
  <div className="flex min-h-screen flex-col">
    <Navbar />
    <main className="flex-1 pb-24 lg:pb-0 lg:pl-[72px]">
      <Outlet />
    </main>
    <div className="lg:pl-[72px]">
      <Footer />
    </div>
  </div>
);
