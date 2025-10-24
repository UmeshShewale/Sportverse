import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { adminAPI } from '../../services/api'
import { FaUsers, FaTrophy, FaChartLine, FaCog, FaUserCheck, FaUserTimes, FaEye, FaUser } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import NavbarAdmin from '../../components/NavbarAdmin'
import { liveBiddingAPI } from '../../services/api' // Added import for liveBiddingAPI

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      console.log('Fetching dashboard data...')
      const response = await adminAPI.getDashboard()
      console.log('Dashboard API response:', response)
      
      if (response.status === 'SUCCESS') {
        console.log('Dashboard data:', response.dashboard)
        console.log('Auction history from dashboard:', response.dashboard?.auctionHistory)
        
        // If auction history is not in dashboard, fetch it separately
        if (!response.dashboard?.auctionHistory || response.dashboard.auctionHistory.length === 0) {
          console.log('Fetching auction history separately...')
          try {
            const auctionResponse = await liveBiddingAPI.getAuctionHistory()
            if (auctionResponse.status === 'SUCCESS') {
              response.dashboard.auctionHistory = auctionResponse.data || []
              console.log('Separate auction history:', response.dashboard.auctionHistory)
            }
          } catch (auctionError) {
            console.error('Error fetching separate auction history:', auctionError)
          }
        }
        
        setDashboardData(response.dashboard)
      } else {
        console.error('Dashboard API error:', response.message)
        setError(response.message || 'Failed to fetch dashboard data')
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdatePlayerStatus = async (playerId, newStatus) => {
    try {
      const response = await adminAPI.updatePlayerStatus(playerId, newStatus)
      if (response.status === 'SUCCESS') {
        // Refresh dashboard data
        fetchDashboardData()
        alert(`Player ${newStatus} successfully!`)
      } else {
        setError(response.message || 'Failed to update player status')
      }
    } catch (error) {
      console.error('Error updating player status:', error)
      setError('Failed to update player status')
    }
  }

  if (loading) {
    return (
      <>
        <NavbarAdmin />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
            <p className="text-purple-300">Loading dashboard...</p>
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
              onClick={fetchDashboardData}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
            >
              Retry
            </button>
          </div>
        </div>
      </>
    )
  }

  if (!dashboardData) {
    return (
      <>
        <NavbarAdmin />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <div className="text-center">
            <p className="text-purple-300 mb-4">No dashboard data available</p>
            <button
              onClick={fetchDashboardData}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
            >
              Retry
            </button>
          </div>
        </div>
      </>
    )
  }

  // Safely destructure with fallbacks
  const { allPlayers = [], acceptedPlayers = [], allTeams = [], auctionHistory = [] } = dashboardData || {}

  // Calculate statistics
  const totalPlayers = allPlayers?.length || 0
  const acceptedCount = allPlayers?.filter(p => p.status === 'accepted').length || 0
  const rejectedCount = allPlayers?.filter(p => p.status === 'rejected').length || 0
  const pendingCount = allPlayers?.filter(p => p.status === 'inprogress').length || 0
  const totalAuctions = auctionHistory?.length || 0

  return (
    <>
      <NavbarAdmin />
      <div className="min-h-screen bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bebas text-white mb-2">Admin Dashboard</h1>
            <p className="text-purple-300">Manage players, teams, and auctions</p>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          >
            <div className="bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-300 text-sm">Total Players</p>
                  <p className="text-3xl font-bold text-white">{totalPlayers}</p>
                </div>
                <div className="w-12 h-12 bg-purple-600/20 rounded-lg flex items-center justify-center">
                  <FaUsers className="text-purple-400 text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-300 text-sm">Accepted Players</p>
                  <p className="text-3xl font-bold text-white">{acceptedCount}</p>
                </div>
                <div className="w-12 h-12 bg-green-600/20 rounded-lg flex items-center justify-center">
                  <FaUserCheck className="text-green-400 text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-300 text-sm">Total Teams</p>
                  <p className="text-3xl font-bold text-white">{allTeams?.length || 0}</p>
                </div>
                <div className="w-12 h-12 bg-electricBlue/20 rounded-lg flex items-center justify-center">
                  <FaTrophy className="text-electricBlue text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-300 text-sm">Total Auctions</p>
                  <p className="text-3xl font-bold text-white">{totalAuctions}</p>
                </div>
                <div className="w-12 h-12 bg-rose-600/20 rounded-lg flex items-center justify-center">
                  <FaChartLine className="text-rose-400 text-xl" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Players Section */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bebas text-white">All Players ({totalPlayers})</h2>
                <button
                  onClick={() => navigate('/admin/player-list')}
                  className="text-purple-400 hover:text-white transition-colors"
                >
                  <FaEye className="text-xl" />
                </button>
              </div>

              {/* Player Statistics */}
              <div className="mb-4 p-4 bg-darkBlue-700 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span className="text-green-400">Accepted: {acceptedCount}</span>
                  <span className="text-rose-400">Rejected: {rejectedCount}</span>
                  <span className="text-yellow-400">Pending: {pendingCount}</span>
                </div>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {allPlayers && allPlayers.length > 0 ? (
                  allPlayers.map((player) => (
                    <div
                      key={player.playerId}
                      className="bg-darkBlue-700 rounded-lg p-4 border border-purple-600/10 hover:border-purple-500/30 transition-all duration-200"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-purple-600/20 rounded-lg flex items-center justify-center">
                              <FaUser className="text-purple-400 text-sm" />
                            </div>
                            <div>
                              <h3 className="text-white font-medium">{player.playerName}</h3>
                              <p className="text-purple-300 text-sm">{player.sportRole}</p>
                            </div>
                          </div>
                          <p className="text-electricBlue text-sm mt-1">
                            Base Price: ₹{player.basePrice?.toLocaleString()}
                          </p>
                          {player.experience && (
                            <p className="text-purple-300 text-xs mt-1">
                              Experience: {player.experience.length > 100 ? player.experience.substring(0, 100) + '...' : player.experience}
                            </p>
                          )}
                          {player.achievements && (
                            <p className="text-purple-300 text-xs mt-1">
                              Achievements: {player.achievements.length > 100 ? player.achievements.substring(0, 100) + '...' : player.achievements}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              player.status === 'accepted'
                                ? 'bg-green-600/20 text-green-400'
                                : player.status === 'rejected'
                                ? 'bg-rose-600/20 text-rose-400'
                                : 'bg-yellow-600/20 text-yellow-400'
                            }`}
                          >
                            {player.status}
                          </span>
                          {player.status === 'inprogress' && (
                            <div className="flex space-x-1">
                              <button
                                onClick={() => handleUpdatePlayerStatus(player.playerId, 'accepted')}
                                className="w-6 h-6 bg-green-600 hover:bg-green-700 rounded flex items-center justify-center transition-colors"
                                title="Accept Player"
                              >
                                <FaUserCheck className="text-white text-xs" />
                              </button>
                              <button
                                onClick={() => handleUpdatePlayerStatus(player.playerId, 'rejected')}
                                className="w-6 h-6 bg-rose-600 hover:bg-rose-700 rounded flex items-center justify-center transition-colors"
                                title="Reject Player"
                              >
                                <FaUserTimes className="text-white text-xs" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <FaUsers className="text-4xl text-purple-400 mx-auto mb-2" />
                    <p className="text-purple-300">No players found</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Teams Section */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bebas text-white">Teams</h2>
                <button
                  onClick={() => navigate('/admin/team-list')}
                  className="text-purple-400 hover:text-white transition-colors"
                >
                  <FaEye className="text-xl" />
                </button>
              </div>

              <div className="space-y-4 max-h-96 overflow-y-auto">
                {allTeams && allTeams.length > 0 ? (
                  allTeams.map((team) => (
                    <div
                      key={team.teamId}
                      className="bg-darkBlue-700 rounded-lg p-4 border border-purple-600/10"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-white font-medium">{team.teamName}</h3>
                          <p className="text-electricBlue text-sm">
                            Purse: ₹{team.remainingPurse?.toLocaleString()}
                          </p>
                          <p className="text-purple-300 text-sm">
                            Players: {team.playerCount}
                          </p>
                        </div>
                        <div className="w-8 h-8 bg-electricBlue/20 rounded-lg flex items-center justify-center">
                          <FaTrophy className="text-electricBlue" />
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <FaTrophy className="text-4xl text-electricBlue mx-auto mb-2" />
                    <p className="text-purple-300">No teams found</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <button
              onClick={() => navigate('/admin/player-list')}
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white p-6 rounded-xl transition-all duration-300"
            >
              <FaUsers className="text-2xl mb-2" />
              <h3 className="text-lg font-semibold">Manage Players</h3>
              <p className="text-purple-200 text-sm">View and manage all players</p>
            </button>

            <button
              onClick={() => navigate('/admin/team-list')}
              className="bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white p-6 rounded-xl transition-all duration-300"
            >
              <FaTrophy className="text-2xl mb-2" />
              <h3 className="text-lg font-semibold">Manage Teams</h3>
              <p className="text-rose-200 text-sm">View and manage all teams</p>
            </button>
          </motion.div>
        </div>
      </div>
    </>
  )
}

export default AdminDashboard