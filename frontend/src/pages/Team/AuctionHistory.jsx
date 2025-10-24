import { useState, useEffect, useContext } from 'react'
import { motion } from 'framer-motion'
import { liveBiddingAPI, auctionAPI } from '../../services/api'
import { AuthContext } from '../../context/AuthContext'
import NavbarTeam from '../../components/NavbarTeam'
import { FaTrophy, FaUser, FaMoneyBillWave, FaCalendar, FaClock, FaSpinner } from 'react-icons/fa'

export default function TeamAuctionHistory() {
  const { user } = useContext(AuthContext)
  const [auctionHistory, setAuctionHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAuctionHistory()
  }, [user])

  const fetchAuctionHistory = async () => {
    try {
      setLoading(true)
      setError('')

      // Get complete auction history from all sources
      let allHistoryData = []

      // 1. Get general auction history (all auctions)
      try {
        const generalResponse = await liveBiddingAPI.getAuctionHistory()
        if (generalResponse.status === 'SUCCESS' && generalResponse.data) {
          console.log('General auction history:', generalResponse.data)
          allHistoryData = [...allHistoryData, ...generalResponse.data]
        }
      } catch (error) {
        console.log('General auction history not available:', error)
      }

      // 1.5. Try the new all auction history endpoint
      try {
        const allResponse = await liveBiddingAPI.getAllAuctionHistory()
        if (allResponse.status === 'SUCCESS' && allResponse.data) {
          console.log('All auction history:', allResponse.data)
          allHistoryData = [...allHistoryData, ...allResponse.data]
        }
      } catch (error) {
        console.log('All auction history not available:', error)
      }

      // 2. Get team-specific auction history
      if (user?.id) {
        try {
          const teamResponse = await liveBiddingAPI.getTeamAuctionHistory(user.id)
          if (teamResponse.status === 'SUCCESS' && teamResponse.data) {
            console.log('Team-specific auction history:', teamResponse.data)
            // Merge team-specific data with general data
            const teamData = teamResponse.data
            allHistoryData = [...allHistoryData, ...teamData]
          }
        } catch (error) {
          console.log('Team-specific history not available:', error)
        }
      }

      // 3. Try auction API as additional source
      if (user?.id) {
        try {
          const auctionResponse = await auctionAPI.getAuctionsByTeam(user.id)
          if (auctionResponse.status === 'SUCCESS' && auctionResponse.data) {
            console.log('Auction API history:', auctionResponse.data)
            allHistoryData = [...allHistoryData, ...auctionResponse.data]
          }
        } catch (error) {
          console.log('Auction API history not available:', error)
        }
      }

      // Remove duplicates based on auctionId or combination of playerId and timestamp
      const uniqueHistory = allHistoryData.filter((auction, index, self) => {
        if (auction.auctionId) {
          return index === self.findIndex(a => a.auctionId === auction.auctionId)
        } else if (auction.playerId && auction.timestamp) {
          return index === self.findIndex(a => 
            a.playerId === auction.playerId && 
            a.timestamp === auction.timestamp
          )
        }
        return true
      })

      // Sort by timestamp (most recent first)
      uniqueHistory.sort((a, b) => {
        const dateA = new Date(a.timestamp || a.date || a.createdAt || 0)
        const dateB = new Date(b.timestamp || b.date || b.createdAt || 0)
        return dateB - dateA
      })

      console.log('Final auction history:', uniqueHistory)
      setAuctionHistory(uniqueHistory)
    } catch (error) {
      console.error('Error fetching auction history:', error)
      setError('Failed to load auction history')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatTime = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'sold':
        return 'bg-green-600/20 text-green-400'
      case 'unsold':
        return 'bg-red-600/20 text-red-400'
      case 'in_progress':
      case 'active':
        return 'bg-blue-600/20 text-blue-400'
      default:
        return 'bg-gray-600/20 text-gray-400'
    }
  }

  if (loading) {
    return (
      <>
        <NavbarTeam />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <div className="text-center">
            <FaSpinner className="animate-spin text-4xl text-purple-500 mx-auto mb-4" />
            <p className="text-purple-300">Loading auction history...</p>
          </div>
        </div>
      </>
    )
  }

  if (error) {
    return (
      <>
        <NavbarTeam />
        <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <p className="text-rose-400 mb-4">{error}</p>
          <button 
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
            onClick={fetchAuctionHistory}
          >
            Retry
          </button>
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
            <h1 className="text-4xl font-bebas text-white mb-2">Auction History</h1>
            <p className="text-purple-300">View previous auction details and results</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-darkBlue-800 rounded-xl p-8 border border-purple-600/20"
          >
            {auctionHistory.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-purple-600/30">
                      <th className="py-3 px-6 text-left text-purple-300 font-semibold">Player Name</th>
                      <th className="py-3 px-6 text-left text-purple-300 font-semibold">Sport Role</th>
                      <th className="py-3 px-6 text-left text-purple-300 font-semibold">Team</th>
                      <th className="py-3 px-6 text-right text-purple-300 font-semibold">Amount</th>
                      <th className="py-3 px-6 text-center text-purple-300 font-semibold">Date</th>
                      <th className="py-3 px-6 text-center text-purple-300 font-semibold">Time</th>
                      <th className="py-3 px-6 text-center text-purple-300 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auctionHistory.map((auction, index) => (
                      <motion.tr
                        key={auction.id || index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
                        className={`border-b border-purple-600/20 hover:bg-purple-600/10 ${
                          auction.teamId === user?.id ? 'bg-blue-600/10' : ''
                        }`}
                      >
                        <td className="py-4 px-6 text-left text-white">
                          <div className="flex items-center">
                            <FaUser className="text-purple-400 mr-2" />
                            <span className="font-semibold">{auction.playerName || auction.player?.name || 'Unknown Player'}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-left text-purple-300">
                          {auction.sportRole || auction.player?.sportRole || 'N/A'}
                        </td>
                        <td className="py-4 px-6 text-left text-purple-300">
                          {auction.teamName || auction.team?.name || auction.biddingTeam || 'N/A'}
                        </td>
                        <td className="py-4 px-6 text-right text-electricBlue font-semibold">
                          <div className="flex items-center justify-end">
                            <FaMoneyBillWave className="text-electricBlue mr-1" />
                            ₹{auction.finalPrice || auction.bidAmount || auction.amount || '0'?.toLocaleString()}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center text-purple-300">
                          <div className="flex items-center justify-center">
                            <FaCalendar className="text-purple-400 mr-1" />
                            {formatDate(auction.timestamp || auction.date || auction.createdAt)}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center text-purple-300">
                          <div className="flex items-center justify-center">
                            <FaClock className="text-purple-400 mr-1" />
                            {formatTime(auction.timestamp || auction.date || auction.createdAt)}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(auction.status)}`}>
                            {auction.status || 'Completed'}
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <FaTrophy className="text-6xl text-purple-400 mx-auto mb-4" />
                <p className="text-purple-300 mb-2">No auction history available</p>
                <p className="text-purple-400 text-sm">Auction history will appear here once auctions are completed</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </>
  )
}