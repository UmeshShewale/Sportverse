import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { playerAPI } from '../../services/api'
import { FaUser, FaEye, FaTrophy, FaCheckCircle, FaTimesCircle, FaClock } from 'react-icons/fa'
import NavbarPlayer from '../../components/NavbarPlayer'

export default function PlayerDashboard() {
  const { user } = useAuth()
  const [playerProfile, setPlayerProfile] = useState(null)
  const [auctionStatus, setAuctionStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchPlayerData()
  }, [])

  const fetchPlayerData = async () => {
    try {
      setLoading(true)
      
      // Fetch player dashboard data (includes profile and auction info)
      const dashboardResponse = await playerAPI.getDashboard()
      console.log('Player dashboard response:', dashboardResponse)
      
      if (dashboardResponse.status === 'SUCCESS') {
        setPlayerProfile(dashboardResponse.profile)
        
        // Check if player is sold from auction history
        if (dashboardResponse.dashboard?.auctionHistory && dashboardResponse.dashboard.auctionHistory.length > 0) {
          // Player has been sold
          const latestAuction = dashboardResponse.dashboard.auctionHistory[0]
          setAuctionStatus({
            status: 'sold',
            teamName: latestAuction.teamName,
            finalPrice: latestAuction.finalPrice,
            timestamp: latestAuction.timestamp
          })
        } else {
          // Player is unsold
          setAuctionStatus({
            status: 'unsold'
          })
        }
      } else {
        setError(dashboardResponse.message || 'Failed to fetch player data')
      }
    } catch (error) {
      console.error('Error fetching player data:', error)
      setError('Failed to load player data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <>
        <NavbarPlayer />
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
        <NavbarPlayer />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <div className="text-center">
            <p className="text-rose-400 mb-4">{error}</p>
            <button
              onClick={fetchPlayerData}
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
      <NavbarPlayer />
      <div className="min-h-screen bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bebas text-white mb-2">My Auction Dashboard</h1>
            <p className="text-purple-300">View your auction status and results</p>
          </motion.div>

          {/* Auction Status Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            {auctionStatus?.status === 'sold' ? (
              <div className="bg-green-600/20 border border-green-500/30 rounded-xl p-8 text-center">
                <div className="flex items-center justify-center mb-4">
                  <FaCheckCircle className="text-6xl text-green-400 mr-4" />
                  <div>
                    <h2 className="text-4xl font-bold text-green-400 mb-2">YOU ARE SOLD!</h2>
                    <p className="text-2xl font-semibold text-white">
                      Team: <span className="text-green-400">{auctionStatus.teamName}</span>
                    </p>
                    <p className="text-xl text-green-300 mt-2">
                      Final Price: ₹{auctionStatus.finalPrice?.toLocaleString()}
                    </p>
                    <p className="text-purple-300 text-sm mt-2">
                      Sold on: {new Date(auctionStatus.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ) : auctionStatus?.status === 'unsold' ? (
              <div className="bg-yellow-600/20 border border-yellow-500/30 rounded-xl p-8 text-center">
                <div className="flex items-center justify-center mb-4">
                  <FaClock className="text-6xl text-yellow-400 mr-4" />
                  <div>
                    <h2 className="text-4xl font-bold text-yellow-400 mb-2">YOU ARE UNSOLD</h2>
                    <p className="text-xl text-yellow-300">
                      Your auction has not happened yet or you were not sold
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-purple-600/20 border border-purple-500/30 rounded-xl p-8 text-center">
                <div className="flex items-center justify-center mb-4">
                  <FaUser className="text-6xl text-purple-400 mr-4" />
                  <div>
                    <h2 className="text-2xl font-bold text-purple-400 mb-2">Auction Status Unknown</h2>
                    <p className="text-purple-300">
                      Unable to determine your auction status
                    </p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </>
  )
}