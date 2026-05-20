import React from 'react';
import { assets } from '../../assets/assets';

const Footer = () => {
  return (
    <footer className="bg-gray-900 md:px-36 w-full mt-10">

      {/* Top Footer Section */}
      <div className="flex flex-col md:flex-row items-start md:items-start justify-between px-8 md:px-0 gap-10 md:gap-32 py-10 border-b border-white/30">

        {/* LEFT SECTION */}
        <div className="flex flex-col md:items-start items-center w-full md:w-auto">

          <img 
            src={assets.logo_dark} 
            alt="AcademIQ logo" 
            className="w-64 md:w-80 mb-2"
          />

          <p className="mt-3 text-center md:text-left text-sm md:text-base text-white/80 max-w-md">
            Empowering learners everywhere. Learn, grow, and achieve your goals 
            with our all-in-one learning platform.
          </p>

        </div>

        {/* RIGHT SECTION */}
        <div className="flex flex-col md:items-end items-center justify-center w-full md:w-auto">

          <ul className="flex flex-col items-center md:items-end gap-3 text-sm md:text-base">

            <li>
              <a href="/" className="text-white/80 hover:text-blue-400 transition">
                Home
              </a>
            </li>

            <li>
              <a href="/about-us" className="text-white/80 hover:text-blue-400 transition">
                About us
              </a>
            </li>

            <li className="text-white/80">
              Contact us
            </li>

            <li className="text-white/80">
              📞 +91 98765 43210
            </li>

            <li className="text-white/80">
              ✉ support@academiq.com
            </li>

        </ul>

        </div>

      </div>

      {/* Bottom Copyright */}
      <div className="py-4 text-center">
        <p className="text-xs md:text-sm text-white/60">
          Copyright 2026 © AcademIQ. All Rights Reserved.
        </p>
      </div>

    </footer>
  );
};

export default Footer;