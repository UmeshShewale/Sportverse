import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { adminAPI } from '../../services/api'
import NavbarAdmin from '../../components/NavbarAdmin'
import { FaUser, FaSpinner, FaCheckCircle, FaTimesCircle } from 'react-icons/fa'

export default function AdminPlayerList() {
  const [players, setPlayers] = useState([])
  const [allPlayers, setAllPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPlayers()
  }, [])

  const fetchPlayers = async () => {
    try {
      setLoading(true)
      const response = await adminAPI.getAllPlayers()
      if (response.status === 'SUCCESS') {
        const allPlayersData = response.players || []
        setAllPlayers(allPlayersData)
        // Filter to show only pending players (inprogress status)
        const pendingPlayers = allPlayersData.filter(player => player.status === 'inprogress')
        setPlayers(pendingPlayers)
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

  const handleAcceptPlayer = async (playerId) => {
    try {
      const response = await adminAPI.updatePlayerStatus(playerId, 'accepted')
      if (response.status === 'SUCCESS') {
        // Remove the player from the list since they are no longer pending
        setPlayers(players.filter(player => player.playerId !== playerId))
        // Update allPlayers to reflect the status change
        setAllPlayers(prev => prev.map(player => 
          player.playerId === playerId 
            ? { ...player, status: 'accepted' }
            : player
        ))
        alert('Player accepted successfully! They are now available for bidding.')
      } else {
        alert('Failed to accept player: ' + response.message)
      }
    } catch (error) {
      console.error('Error accepting player:', error)
      alert('Failed to accept player')
    }
  }

  const handleRejectPlayer = async (playerId) => {
    if (!window.confirm('Are you sure you want to reject this player? They will not be available for bidding.')) {
      return
    }

    try {
      const response = await adminAPI.updatePlayerStatus(playerId, 'rejected')
      if (response.status === 'SUCCESS') {
        // Remove the player from the list since they are no longer pending
        setPlayers(players.filter(player => player.playerId !== playerId))
        // Update allPlayers to reflect the status change
        setAllPlayers(prev => prev.map(player => 
          player.playerId === playerId 
            ? { ...player, status: 'rejected' }
            : player
        ))
        alert('Player rejected successfully! They will not be available for bidding.')
      } else {
        alert('Failed to reject player: ' + response.message)
      }
    } catch (error) {
      console.error('Error rejecting player:', error)
      alert('Failed to reject player')
    }
  }

  // Calculate statistics
  const acceptedCount = allPlayers.filter(p => p.status === 'accepted').length
  const rejectedCount = allPlayers.filter(p => p.status === 'rejected').length
  const inProgressCount = allPlayers.filter(p => p.status === 'inprogress').length

  if (loading) {
    return (
      <>
        <NavbarAdmin />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <div className="text-center">
            <FaSpinner className="animate-spin text-4xl text-purple-500 mx-auto mb-4" />
            <p className="text-purple-300">Loading pending players...</p>
          </div>
        </div>
      </>
    )
  }

  if (error) {
    return (
      <>
        <NavbarAdmin />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <div className="text-center">
            <p className="text-rose-400 mb-4">{error}</p>
            <button
              onClick={fetchPlayers}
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
      <NavbarAdmin />
      <div className="min-h-screen bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800 p-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bebas text-white mb-2">Player Management</h1>
            <p className="text-purple-300">Review and approve/reject recently registered players for bidding</p>
          </motion.div>

          {/* Statistics Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          >
            <div className="bg-green-600/20 border border-green-500/30 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-300 text-sm font-medium">Accepted Players</p>
                  <p className="text-3xl font-bold text-green-400">{acceptedCount}</p>
                </div>
                <div className="w-12 h-12 bg-green-600/30 rounded-lg flex items-center justify-center">
                  <FaCheckCircle className="text-green-400 text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-rose-600/20 border border-rose-500/30 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-rose-300 text-sm font-medium">Rejected Players</p>
                  <p className="text-3xl font-bold text-rose-400">{rejectedCount}</p>
                </div>
                <div className="w-12 h-12 bg-rose-600/30 rounded-lg flex items-center justify-center">
                  <FaTimesCircle className="text-rose-400 text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-yellow-600/20 border border-yellow-500/30 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-300 text-sm font-medium">In Progress</p>
                  <p className="text-3xl font-bold text-yellow-400">{inProgressCount}</p>
                </div>
                <div className="w-12 h-12 bg-yellow-600/30 rounded-lg flex items-center justify-center">
                  <FaUser className="text-yellow-400 text-xl" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Summary Text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8 bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20"
          >
            <h2 className="text-xl font-bebas text-white mb-2">Player Status Summary</h2>
            <p className="text-purple-300">
              Total Players: <span className="text-white font-semibold">{allPlayers.length}</span> | 
              Accepted: <span className="text-green-400 font-semibold">{acceptedCount}</span> | 
              Rejected: <span className="text-rose-400 font-semibold">{rejectedCount}</span> | 
              In Progress: <span className="text-yellow-400 font-semibold">{inProgressCount}</span>
            </p>
          </motion.div>

          {players.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-darkBlue-800 rounded-xl p-8 border border-purple-600/20 text-center"
            >
              <FaUser className="text-6xl text-purple-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bebas text-white mb-2">No Pending Players</h2>
              <p className="text-purple-300">There are no players waiting for approval at the moment.</p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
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
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-600/20 text-yellow-400">
                      Pending Review
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-white mb-2">{player.playerName}</h3>
                  <p className="text-purple-300 text-sm mb-2">{player.sportRole}</p>
                  <p className="text-electricBlue text-lg font-semibold mb-2">
                    ₹{player.basePrice?.toLocaleString()}
                  </p>
                  {player.experience && (
                    <p className="text-purple-300 text-xs mb-1">
                      Experience: {player.experience.length > 80 ? player.experience.substring(0, 80) + '...' : player.experience}
                    </p>
                  )}
                  {player.achievements && (
                    <p className="text-purple-300 text-xs mb-4">
                      Achievements: {player.achievements.length > 80 ? player.achievements.substring(0, 80) + '...' : player.achievements}
                    </p>
                  )}

                  {/* Accept/Reject buttons */}
                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleAcceptPlayer(player.playerId)}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center justify-center transition-colors duration-200"
                    >
                      <FaCheckCircle className="mr-2" />
                      Accept
                    </button>
                    <button
                      onClick={() => handleRejectPlayer(player.playerId)}
                      className="flex-1 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg flex items-center justify-center transition-colors duration-200"
                    >
                      <FaTimesCircle className="mr-2" />
                      Reject
                    </button>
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
              Pending Players: <span className="text-white font-semibold">{players.length}</span>
            </p>
            <p className="text-purple-300 mt-2 text-sm">
              These players have recently registered and are waiting for your approval to participate in bidding.
            </p>
          </motion.div>
        </div>
      </div>
    </>
  )
}