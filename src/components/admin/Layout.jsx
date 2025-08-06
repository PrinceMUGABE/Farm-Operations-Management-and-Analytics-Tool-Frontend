/* eslint-disable no-unused-vars */
import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import img from "../../assets/pictures/Sorghum-1.jpg";

function Layout() {
  const backgroundStyle = {
    backgroundImage: `url(${img})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
    backgroundRepeat: 'no-repeat',
  };

  return (
    <div 
      className="flex min-h-screen overflow-x-hidden"
      style={backgroundStyle}
    >
      {/* Dark overlay for better readability */}
      <div className="absolute inset-0 bg-black bg-opacity-70 -z-10"></div>
      
      <Sidebar />
      
      <div className="flex-1 ml-0 md:ml-56 w-full overflow-x-auto">
        <main className="max-w-7xl mx-auto p-4 w-full">
          <div className="min-w-[320px] bg-gray-300 bg-opacity-90 rounded-lg p-4">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default Layout;