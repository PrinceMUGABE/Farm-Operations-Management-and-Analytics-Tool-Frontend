/* eslint-disable no-unused-vars */
import React from 'react';
import { Outlet } from 'react-router-dom';
import Customer_Header from './Header';
import img from "../../assets/pictures/Sorghum-1.jpg";

function Customer_Layout() {
  const backgroundStyle = {
      backgroundImage: `url(${img})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      backgroundRepeat: 'no-repeat',
    };

  return (
    <div className="min-h-screen flex flex-col" style={backgroundStyle}>
      <Customer_Header />
      <main className="flex-grow flex flex-col">
        <Outlet />
      </main>
    </div>
  );
}

export default Customer_Layout;