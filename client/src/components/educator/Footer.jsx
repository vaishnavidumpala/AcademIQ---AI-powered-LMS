





import { assets } from '../../assets/assets';

const Footer = () => {
  return (
    <footer className="w-full border-t border-gray-200 bg-white">
      <div className="mx-auto flex w-full max-w-6xl items-center px-4 py-4 md:px-8">
        <div className="flex items-center gap-4">
          <img className="hidden md:block w-20" src={assets.logo} alt="logo" />
          <div className="hidden md:block h-7 w-px bg-gray-300" />
        </div>

        <p className="flex-1 text-center text-xs md:text-sm text-gray-500">
          Copyright 2025 © AcademIQ. All Right Reserved.
        </p>

        <div className="flex items-center gap-3">
          <a href="#">
            <img src={assets.facebook_icon} alt="facebook_icon" />
          </a>
          <a href="#">
            <img src={assets.twitter_icon} alt="twitter_icon" />
          </a>
          <a href="#">
            <img src={assets.instagram_icon} alt="instagram_icon" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;