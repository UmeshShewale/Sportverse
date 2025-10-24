import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { FaCrown, FaSignInAlt, FaUserPlus, FaUsers } from 'react-icons/fa'

const LandingPage = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800 flex items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Logo and Title */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="mb-8"
          >
            <div className="w-24 h-24 bg-gradient-to-r from-purple-600 to-electricBlue rounded-full flex items-center justify-center mx-auto mb-6">
              <FaCrown className="text-white text-4xl" />
            </div>
            <h1 className="text-6xl font-bebas text-white mb-4">
              SportVerse
            </h1>
            <p className="text-xl text-purple-300 mb-8">
              The Ultimate Sports Auction Platform
            </p>
          </motion.div>

          {/* Description */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-12"
          >
            <p className="text-lg text-white/80 mb-6 max-w-2xl mx-auto">
              Experience the thrill of live sports auctions. Join as a player to showcase your skills, 
              or as a team to build your dream squad. Admin controls ensure fair play and transparency.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
              <div className="bg-darkBlue-800/50 rounded-lg p-6 border border-purple-600/20">
                <h3 className="text-xl font-semibold text-white mb-2">Players</h3>
                <p className="text-purple-300 text-sm">
                  Register your profile and get ready for the auction
                </p>
              </div>
              <div className="bg-darkBlue-800/50 rounded-lg p-6 border border-purple-600/20">
                <h3 className="text-xl font-semibold text-white mb-2">Teams</h3>
                <p className="text-purple-300 text-sm">
                  Build your dream team through strategic bidding
                </p>
              </div>
              <div className="bg-darkBlue-800/50 rounded-lg p-6 border border-purple-600/20">
                <h3 className="text-xl font-semibold text-white mb-2">Live Auctions</h3>
                <p className="text-purple-300 text-sm">
                  Real-time bidding with instant updates
                </p>
              </div>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
              className="bg-gradient-to-r from-purple-600 to-electricBlue text-white px-8 py-4 rounded-lg font-semibold text-lg flex items-center justify-center hover:from-purple-700 hover:to-electricBlue-700 transition-all duration-300"
            >
              <FaSignInAlt className="mr-2" />
              Login
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/register')}
              className="bg-transparent border-2 border-purple-600 text-purple-300 px-8 py-4 rounded-lg font-semibold text-lg flex items-center justify-center hover:bg-purple-600 hover:text-white transition-all duration-300"
            >
              <FaUserPlus className="mr-2" />
              Register
            </motion.button>
          </motion.div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-16 text-purple-300 text-sm"
          >
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/about')}
                className="flex items-center text-purple-300 hover:text-white transition-colors"
              >
                <FaUsers className="mr-2" />
                About Our Team
              </motion.button>
            </div>
            <p>© 2024 SportVerse. All rights reserved.</p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}

export default LandingPage