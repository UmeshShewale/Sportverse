import { useState, useEffect, useContext } from 'react'
import { motion } from 'framer-motion'
import { teamAPI } from '../../services/api'
import { AuthContext } from '../../context/AuthContext'
import NavbarTeam from '../../components/NavbarTeam'
import { FaUser, FaStar, FaTrophy, FaSpinner, FaUsers, FaCrown } from 'react-icons/fa'

export default function TeamMyPlayers() {
  const { user } = useContext(AuthContext)
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [teamProfile, setTeamProfile] = useState(null)

  useEffect(() => {
    if (user?.id) {
      fetchTeamPlayers()
      fetchTeamProfile()
    }
  }, [user])

  const fetchTeamPlayers = async () => {
    try {
      setLoading(true)
      setError('')
      
      if (!user?.id) {
        setError('Team ID not found. Please log in again.')
        return
      }

      console.log('Current team ID:', user.id)
      console.log('Current team name:', user.name)
      console.log('Current user object:', user)

      // Try to get team-specific purchased players first
      let response
      try {
        response = await teamAPI.getTeamPurchasedPlayers(user.id)
        console.log('Team purchased players response:', response)
      } catch (error) {
        console.log('Specific purchased players endpoint not available, trying general method')
        response = await teamAPI.getTeamPlayers()
        console.log('General team players response:', response)
      }

      if (response.status === 'SUCCESS') {
        const allPlayers = response.players || response.data || []
        console.log('All players received:', allPlayers)
        
        // Since the backend now properly filters by team ID, we can trust the data
        // But let's still do some validation to ensure data integrity
        const teamPlayers = allPlayers.filter(player => {
          // Ensure we have all required player information
          if (!player.playerName || !player.sportRole) {
            console.log(`Player missing required info: ${player.playerName || 'Unknown'}`)
            return false
          }
          
          // Ensure the player has a valid purchase amount
          if (!player.bidAmount && !player.finalPrice && player.basePrice === undefined) {
            console.log(`Player ${player.playerName}: No purchase amount found`)
            return false
          }
          
          console.log(`Valid player found: ${player.playerName} - ${player.sportRole} - ₹${player.bidAmount || player.finalPrice || player.basePrice}`)
          return true
        })
        
        console.log('Final team players:', teamPlayers)
        setPlayers(teamPlayers)
      } else {
        setError(response.message || 'Failed to fetch team players')
      }
    } catch (error) {
      console.error('Error fetching team players:', error)
      setError('Failed to load team players')
    } finally {
      setLoading(false)
    }
  }

  const fetchTeamProfile = async () => {
    try {
      if (!user?.id) return

      const response = await teamAPI.getMyProfile()
      if (response.status === 'SUCCESS') {
        setTeamProfile(response.profile)
        console.log('Team profile fetched:', response.profile)
      }
    } catch (error) {
      console.error('Error fetching team profile:', error)
    }
  }

  if (loading) {
    return (
      <>
        <NavbarTeam />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <div className="text-center">
            <FaSpinner className="animate-spin text-4xl text-purple-500 mx-auto mb-4" />
            <p className="text-purple-300">Loading your players...</p>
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
              onClick={fetchTeamPlayers}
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
            <h1 className="text-4xl font-bebas text-white mb-2">My Players</h1>
            <p className="text-purple-300">View all players purchased by your team</p>
          </motion.div>

          {/* Team Statistics */}
          {players.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-6 bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bebas text-white mb-1">{players.length}</div>
                  <div className="text-purple-300 text-sm">Total Players</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bebas text-electricBlue mb-1">
                    ₹{players.reduce((total, player) => total + (player.bidAmount || player.finalPrice || player.basePrice || 0), 0).toLocaleString()}
                  </div>
                  <div className="text-purple-300 text-sm">Total Spent</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bebas text-purple-400 mb-1">
                    ₹{(teamProfile?.purse || 0).toLocaleString()}
                  </div>
                  <div className="text-purple-300 text-sm">Remaining Purse</div>
                </div>
              </div>
            </motion.div>
          )}

          {players.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-darkBlue-800 rounded-xl p-8 border border-purple-600/20 text-center"
            >
              <FaUsers className="text-6xl text-purple-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bebas text-white mb-2">No Players Purchased Yet</h2>
              <p className="text-purple-300 mb-4">Your team hasn't won any player auctions yet.</p>
              <div className="bg-purple-600/10 rounded-lg p-4 border border-purple-600/20">
                <p className="text-purple-200 text-sm font-semibold mb-2">How to acquire players:</p>
                <ul className="text-purple-300 text-sm space-y-1 text-left">
                  <li>• Participate in live bidding sessions</li>
                  <li>• Place competitive bids on players</li>
                  <li>• Win auctions to add players to your team</li>
                  <li>• Manage your purse balance wisely</li>
                </ul>
              </div>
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
                      <FaCrown className="mr-1" />
                      Owned
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-white mb-2">{player.playerName}</h3>
                  <p className="text-purple-300 text-sm mb-2">{player.sportRole}</p>
                  
                  {/* Purchase Amount */}
                  <div className="mb-3 p-2 bg-electricBlue/10 rounded-lg border border-electricBlue/20">
                    <p className="text-electricBlue text-lg font-semibold text-center">
                      ₹{(player.bidAmount || player.finalPrice || player.basePrice || 0).toLocaleString()}
                    </p>
                    <p className="text-electricBlue/70 text-xs text-center">Purchase Amount</p>
                  </div>
                  
                  {/* Player Details */}
                  <div className="space-y-2 mb-4">
                    {player.experience && (
                      <div className="bg-purple-600/10 rounded-lg p-2">
                        <p className="text-purple-300 text-xs">
                          <span className="font-semibold text-purple-200">Experience:</span>
                        </p>
                        <p className="text-purple-300 text-xs">
                          {player.experience.length > 100 ? player.experience.substring(0, 100) + '...' : player.experience}
                        </p>
                      </div>
                    )}
                    
                    {player.achievements && (
                      <div className="bg-purple-600/10 rounded-lg p-2">
                        <p className="text-purple-300 text-xs">
                          <span className="font-semibold text-purple-200">Achievements:</span>
                        </p>
                        <p className="text-purple-300 text-xs">
                          {player.achievements.length > 100 ? player.achievements.substring(0, 100) + '...' : player.achievements}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FaStar className="text-yellow-400 text-sm" />
                      <span className="text-purple-300 text-sm">Bid Amount</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <FaTrophy className="text-electricBlue text-sm" />
                      <span className="text-purple-300 text-sm">Team Player</span>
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
              Total Players: <span className="text-white font-semibold">{players.length}</span>
            </p>
          </motion.div>
        </div>
      </div>
    </>
  )
}
