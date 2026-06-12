import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';

export const MainLayout: React.FC = () => {
  return (
    <div className="app-wrapper">
      <Navbar />
      <main className="content-wrapper">
        <Outlet />
      </main>
    </div>
  );
};
