import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import DefaultAvatar from "../../public/avatars/boy1.png";

const Navbar = ({ authUser, setAuthUser }) => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error("Logout failed");

      toast.success("Logout successful");
      setAuthUser(null);
      navigate("/login");
    } catch (error) {
      toast.error("Logout Failed");
    }
  };

  return (
    <nav className="border-b border-white/10 bg-slate-950 text-white p-4 flex justify-between items-center">
      {/* Logo */}
      <div className="text-lg font-semibold">
        <Link to="/">NavBar</Link>
      </div>

      {/* Navigation Links */}
      <div className="space-x-4 hidden md:flex">
        <Link to="/" className="transition-colors hover:text-blue-400">Home</Link>

      </div>

      {/* Profile Dropdown */}
      <div className="relative">
        {authUser ? (
          <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="focus:outline-none">
            <img 
              src={authUser.profilePicture || DefaultAvatar} 
              alt="Avatar" 
              className="w-10 h-10 rounded-full border border-white/10"
            />
          </button>
        ) : (
          <Link to="/login" className="transition-colors hover:text-blue-400">Login</Link>
        )}

        {isDropdownOpen && (
          <div className="absolute right-0 mt-2 w-40 rounded-xl border border-white/10 bg-slate-900 text-white shadow-2xl shadow-black/30 z-50">
            <ul className="py-2">
              <li>
                <Link to="/DashBoardPage" className="block px-4 py-2 transition-colors hover:bg-white/10 hover:text-blue-400">Profile</Link>
              </li>
              <li>
                <button onClick={handleLogout} className="block w-full text-left px-4 py-2 transition-colors hover:bg-white/10 hover:text-blue-400">
                  Logout
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
