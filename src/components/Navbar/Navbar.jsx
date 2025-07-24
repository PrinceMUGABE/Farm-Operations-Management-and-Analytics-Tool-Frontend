/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { HiMenuAlt3 } from "react-icons/hi";
import { IoMdClose } from "react-icons/io";
import ResponsiveMenu from "./ResponsiveMenu";
import Logo from "../../assets/pictures/minagri.jpg";
import { useNavigate, useLocation } from "react-router-dom";

export const MenuLinks = [
  { id: 1, name: "home", link: "#hero" },
  { id: 4, name: "about", link: "#about" },
  { id: 5, name: "services", link: "#services" },
  { id: 6, name: "contact", link: "#contact" },
];

const Navbar = () => {
  const [showMenu, setShowMenu] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleMenu = () => setShowMenu((prev) => !prev);
  const handleLoginClick = () => navigate("/login");

  const handleLinkClick = (name, link) => {
  if (link.startsWith("#")) {
      // Handle section scrolling
      const targetId = link.substring(1);
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
      // Close mobile menu if open
      setShowMenu(false);
    } else {
      navigate(link);
    }
  };


  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-30 w-full ${
          scrolled ? "bg-white shadow-md border-b border-green-100" : "bg-white bg-opacity-95"
        } transition-all duration-300`}
      >
        <div className="container mx-auto px-4 py-3 md:py-2">
          <div className="flex justify-between items-center">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate("/");
              }}
              className="flex items-center gap-3 bg-white p-1 rounded"
              aria-label="Home"
            >
              <img src={Logo} alt="MINAGRI Logo" className="h-12 w-auto object-contain" />
            </a>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <ul className="flex items-center gap-6">
                {MenuLinks.map(({ id, name, link }) => {
                  const isActive = location.pathname === link || (location.pathname === "/" && link === "/");
                  return (
                    <li key={id}>
                      <a
                        href={link}
                        onClick={(e) => {
                          e.preventDefault();
                          handleLinkClick(name, link);
                        }}
                        className={`text-lg font-medium transition-colors duration-300 ${
                          isActive
                            ? "text-green-800 border-b-2 border-green-800"
                            : "text-gray-800 hover:text-green-700 hover:border-b-2 hover:border-green-700"
                        }`}
                      >
                        {name.charAt(0).toUpperCase() + name.slice(1)}
                      </a>
                    </li>
                  );
                })}
              </ul>

              <button
                onClick={handleLoginClick}
                className="bg-green-700 text-white py-2 px-5 rounded hover:bg-green-800 transition-colors duration-300 font-medium shadow-sm"
                aria-label="Login"
              >
                Login
              </button>
            </nav>

            <button
              onClick={toggleMenu}
              className="md:hidden flex items-center text-gray-800 hover:text-green-700 transition-colors"
              aria-label={showMenu ? "Close menu" : "Open menu"}
            >
              {showMenu ? <IoMdClose size={28} /> : <HiMenuAlt3 size={28} />}
            </button>
          </div>
        </div>

        <ResponsiveMenu
          showMenu={showMenu}
          setShowMenu={setShowMenu}
          handleLinkClick={handleLinkClick}
        />
      </header>


    </>
  );
};

export default Navbar;