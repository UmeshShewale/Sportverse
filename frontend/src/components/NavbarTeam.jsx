import { NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { motion } from 'framer-motion'
import { FaSignOutAlt, FaBars, FaTimes } from 'react-icons/fa'
import logo from '../assets/logo.png'

const NavbarTeam = () => {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const handleLogout = () => {
    console.log('Logout button clicked - Team')
    try {
      logout()
      navigate('/login')
    } catch (error) {
      console.error('Error during logout:', error)
    }
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  return (
    <nav 
      className="bg-gradient-to-r from-darkBlue-800 to-purple-800 text-white shadow-lg relative z-50"
      style={{ pointerEvents: 'auto' }}
    >
      <div className="container-responsive py-3 flex justify-between items-center">
        <div className="flex items-center">
          <NavLink 
            to="/team/profile" 
            className="text-responsive-lg font-bebas tracking-wider flex items-center"
          >
            <div className="relative mr-3">
              <img 
                src={logo} 
                alt="SportVerse Logo" 
                className="w-8 h-8 rounded-full shadow-md"
              />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
            </div>
            <span className="text-white">
              Sport<span className="text-purple-400">Verse</span>
            </span>
            <span className="text-purple-300 text-responsive-sm ml-2 font-normal">Team</span>
          </NavLink>
        </div>

        <div className="hidden md:flex space-x-6">
          <NavLink 
            to="/team/profile" 
            className={({ isActive }) => 
              `btn-touch rounded-md font-lato transition-all duration-300 hover:bg-purple-700 hover:shadow-purple-glow ${
                isActive ? 'bg-purple-600 shadow-purple-glow' : ''
              }`
            }
          >
            Profile
          </NavLink>
          <NavLink 
            to="/team/player-list" 
            className={({ isActive }) => 
              `btn-touch rounded-md font-lato transition-all duration-300 hover:bg-purple-700 hover:shadow-purple-glow ${
                isActive ? 'bg-purple-600 shadow-purple-glow' : ''
              }`
            }
          >
            All Players
          </NavLink>
          <NavLink 
            to="/team/team-list" 
            className={({ isActive }) => 
              `btn-touch rounded-md font-lato transition-all duration-300 hover:bg-purple-700 hover:shadow-purple-glow ${
                isActive ? 'bg-purple-600 shadow-purple-glow' : ''
              }`
            }
          >
            All Teams
          </NavLink>
          <NavLink 
            to="/team/auction-history" 
            className={({ isActive }) => 
              `btn-touch rounded-md font-lato transition-all duration-300 hover:bg-purple-700 hover:shadow-purple-glow ${
                isActive ? 'bg-purple-600 shadow-purple-glow' : ''
              }`
            }
          >
            Auction History
          </NavLink>
          <NavLink 
            to="/team/my-players" 
            className={({ isActive }) => 
              `btn-touch rounded-md font-lato transition-all duration-300 hover:bg-purple-700 hover:shadow-purple-glow ${
                isActive ? 'bg-purple-600 shadow-purple-glow' : ''
              }`
            }
          >
            My Players
          </NavLink>
          <NavLink 
            to="/team/bidding" 
            className={({ isActive }) => 
              `btn-touch rounded-md font-lato transition-all duration-300 hover:bg-purple-700 hover:shadow-purple-glow ${
                isActive ? 'bg-purple-600 shadow-purple-glow' : ''
              }`
            }
          >
            Live Bidding
          </NavLink>
          <NavLink 
            to="/about" 
            className={({ isActive }) => 
              `btn-touch rounded-md font-lato transition-all duration-300 hover:bg-purple-700 hover:shadow-purple-glow ${
                isActive ? 'bg-purple-600 shadow-purple-glow' : ''
              }`
            }
          >
            About Us
          </NavLink>
        </div>

        <button
          onClick={handleLogout}
          className="hidden md:flex items-center bg-rose-500 hover:bg-rose-600 btn-touch rounded-md font-lato transition-all duration-300 cursor-pointer relative z-50"
          style={{ pointerEvents: 'auto' }}
        >
          <FaSignOutAlt className="mr-2" />
          Logout
        </button>

        <button 
          onClick={toggleMenu}
          className="md:hidden text-white focus:outline-none relative z-10 btn-touch"
        >
          {isMenuOpen ? (
            <FaTimes className="h-6 w-6" />
          ) : (
            <FaBars className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="md:hidden bg-darkBlue-700 relative z-20 nav-mobile"
        >
          <div className="nav-mobile-content">
            <NavLink
              to="/team/profile"
              onClick={() => setIsMenuOpen(false)}
              className="nav-item-mobile hover:bg-purple-700"
            >
              Profile
            </NavLink>
            <NavLink
              to="/team/player-list"
              onClick={() => setIsMenuOpen(false)}
              className="nav-item-mobile hover:bg-purple-700"
            >
              All Players
            </NavLink>
            <NavLink
              to="/team/team-list"
              onClick={() => setIsMenuOpen(false)}
              className="nav-item-mobile hover:bg-purple-700"
            >
              All Teams
            </NavLink>
            <NavLink
              to="/team/auction-history"
              onClick={() => setIsMenuOpen(false)}
              className="nav-item-mobile hover:bg-purple-700"
            >
              Auction History
            </NavLink>
            <NavLink
              to="/team/my-players"
              onClick={() => setIsMenuOpen(false)}
              className="nav-item-mobile hover:bg-purple-700"
            >
              My Players
            </NavLink>
            <NavLink
              to="/team/bidding"
              onClick={() => setIsMenuOpen(false)}
              className="nav-item-mobile hover:bg-purple-700"
            >
              Live Bidding
            </NavLink>
            <NavLink
              to="/about"
              onClick={() => setIsMenuOpen(false)}
              className="nav-item-mobile hover:bg-purple-700"
            >
              About Us
            </NavLink>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center btn-touch rounded-md text-base font-medium bg-rose-500 hover:bg-rose-600 cursor-pointer relative z-50 mt-4"
              style={{ pointerEvents: 'auto' }}
            >
              <FaSignOutAlt className="mr-2" />
              Logout
            </button>
          </div>
        </motion.div>
      )}
    </nav>
  )
}

export default NavbarTeam