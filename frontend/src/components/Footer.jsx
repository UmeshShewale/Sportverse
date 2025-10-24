import { motion } from 'framer-motion'
import { FaInstagram, FaLinkedin, FaTwitter, FaFacebook, FaYoutube } from 'react-icons/fa'
import logo from '../assets/logo.png'

const Footer = () => {
  const socialLinks = [
    { icon: FaInstagram, url: 'https://instagram.com/sportverse', label: 'Instagram' },
    { icon: FaLinkedin, url: 'https://linkedin.com/company/sportverse', label: 'LinkedIn' },
    { icon: FaTwitter, url: 'https://twitter.com/sportverse', label: 'Twitter' },
    { icon: FaFacebook, url: 'https://facebook.com/sportverse', label: 'Facebook' },
    { icon: FaYoutube, url: 'https://youtube.com/sportverse', label: 'YouTube' },
  ]

  return (
    <footer className="relative py-responsive mt-auto bg-black backdrop-blur-sm border-t border-gray-700">
      <div className="container-responsive">
        <div className="grid-responsive-2 gap-responsive">
          {/* Logo and Brand Section */}
          <div className="md:col-span-2">
            <div className="flex flex-col sm:flex-row items-center mb-6">
              <div className="relative mr-0 sm:mr-8 mb-4 sm:mb-0">
                <motion.div
                  whileHover={{ 
                    scale: 1.05, 
                    rotate: 2,
                    boxShadow: "0 0 30px rgba(139, 92, 246, 0.4)"
                  }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 300, 
                    damping: 20 
                  }}
                  className="relative"
                >
                  <img 
                    src={logo} 
                    alt="SportVerse Logo" 
                    className="w-24 h-24 sm:w-32 sm:h-32 rounded-full shadow-lg border-2 border-purple-400/60 hover:border-purple-300/80 transition-all duration-300 animate-glow"
                    style={{
                      filter: "drop-shadow(0 0 15px rgba(139, 92, 246, 0.3))",
                    }}
                  />
                </motion.div>
              </div>
              <div className="text-center sm:text-left">
                <h2 className="text-responsive-2xl font-bebas text-white tracking-wider mb-1">
                  <span className="text-white drop-shadow-sm">Sport</span>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-violet-400 to-purple-300 animate-gradient-xy drop-shadow-sm">
                    Verse
                  </span>
                </h2>
                <p className="text-gray-300 text-responsive-sm font-medium">
                  The Ultimate Sports Auction Platform
                </p>
              </div>
            </div>
            <p className="text-gray-400 text-responsive-sm leading-relaxed mb-6 text-center sm:text-left">
              Experience the thrill of live sports auctions. Connect players, teams, and fans in the most exciting bidding platform.
            </p>
            <div className="flex justify-center sm:justify-start space-x-4">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.label}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ 
                    scale: 1.2, 
                    y: -5,
                    rotate: 5,
                    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.3)"
                  }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 400, 
                    damping: 15 
                  }}
                  className="w-12 h-12 bg-gray-800 hover:bg-gray-700 rounded-full flex items-center justify-center text-gray-300 hover:text-white transition-all duration-300 border border-gray-600 hover:border-gray-500 shadow-lg hover:shadow-xl animate-float group btn-touch"
                  title={social.label}
                >
                  <social.icon className="text-lg group-hover:scale-110 transition-transform duration-200" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="text-center sm:text-left">
            <h3 className="text-white font-semibold mb-4 text-responsive-lg">
              Quick Links
            </h3>
            <ul className="space-y-2">
              <li>
                <a href="/" className="text-gray-300 hover:text-white transition-colors text-responsive-sm hover:underline">
                  Home
                </a>
              </li>
              <li>
                <a href="/about" className="text-gray-300 hover:text-white transition-colors text-responsive-sm hover:underline">
                  About Us
                </a>
              </li>
              <li>
                <a href="/how-it-works" className="text-gray-300 hover:text-white transition-colors text-responsive-sm hover:underline">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/contact" className="text-gray-300 hover:text-white transition-colors text-responsive-sm hover:underline">
                  Contact
                </a>
              </li>
              <li>
                <a href="/help" className="text-gray-300 hover:text-white transition-colors text-responsive-sm hover:underline">
                  Help & Support
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-700 mt-8 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-responsive-sm text-center md:text-left">
              © 2024 SportVerse. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer