import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { teamAPI } from '../../services/api'
import NavbarTeam from '../../components/NavbarTeam'
import { FaUser, FaStar, FaTrophy, FaSpinner, FaUsers, FaCheckCircle } from 'react-icons/fa'

export default function TeamPlayerList() {
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAllPlayers()
  }, [])

  const fetchAllPlayers = async () => {
    try {
      setLoading(true)
      const response = await teamAPI.getAllPlayers()
      if (response.status === 'SUCCESS') {
        // Filter to show only accepted players
        const acceptedPlayers = response.players?.filter(player => player.status === 'accepted') || []
        setPlayers(acceptedPlayers)
      } else {
        setError(response.message || 'Failed to fetch players')
      }
    } catch (error) {
      console.error('Error fetching players:', error)
      setError('Failed to load players')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <>
        <NavbarTeam />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <div className="text-center">
            <FaSpinner className="animate-spin text-4xl text-purple-500 mx-auto mb-4" />
            <p className="text-purple-300">Loading players...</p>
          </div>
        </div>
      </>
    )
  }

  if (error) {
    return (
      <>
        <NavbarTeam />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <div className="text-center">
            <p className="text-rose-400 mb-4">{error}</p>
            <button
              onClick={fetchAllPlayers}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
            >
              Retry
            </button>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <NavbarTeam />
      <div className="min-h-screen bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800 p-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bebas text-white mb-2">All Players</h1>
            <p className="text-purple-300">View all players accepted by admin for auction</p>
          </motion.div>

          {players.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-darkBlue-800 rounded-xl p-8 border border-purple-600/20 text-center"
            >
              <FaUsers className="text-6xl text-purple-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bebas text-white mb-2">No Players Found</h2>
              <p className="text-purple-300">There are no accepted players available for auction yet.</p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {players.map((player, index) => (
                <motion.div
                  key={player.playerId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20 hover:border-purple-500/40 transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-purple-600/20 rounded-lg flex items-center justify-center">
                      <FaUser className="text-purple-400 text-xl" />
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-600/20 text-green-400 flex items-center">
                      <FaCheckCircle className="mr-1" />
                      Accepted
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-white mb-2">{player.playerName}</h3>
                  <p className="text-purple-300 text-sm mb-2">{player.sportRole}</p>
                  
                  {player.experience && (
                    <p className="text-purple-300 text-xs mb-2">
                      <span className="font-semibold">Experience:</span> {player.experience.length > 80 ? player.experience.substring(0, 80) + '...' : player.experience}
                    </p>
                  )}
                  
                  {player.achievements && (
                    <p className="text-purple-300 text-xs mb-4">
                      <span className="font-semibold">Achievements:</span> {player.achievements.length > 80 ? player.achievements.substring(0, 80) + '...' : player.achievements}
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FaStar className="text-yellow-400 text-sm" />
                      <span className="text-purple-300 text-sm">Available for Auction</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <FaTrophy className="text-electricBlue text-sm" />
                      <span className="text-purple-300 text-sm">Ready to Bid</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8 text-center"
          >
            <p className="text-purple-300">
              Total Accepted Players: <span className="text-white font-semibold">{players.length}</span>
            </p>
          </motion.div>
        </div>
      </div>
    </>
  )
}