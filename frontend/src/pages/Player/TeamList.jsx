import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { playerAPI } from '../../services/api'
import NavbarPlayer from '../../components/NavbarPlayer'
import { FaTrophy, FaUsers, FaMoneyBillWave, FaSpinner } from 'react-icons/fa'

export default function TeamList() {
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchTeams()
  }, [])

  const fetchTeams = async () => {
    try {
      setLoading(true)
      const response = await playerAPI.getAllTeams()
      if (response.status === 'SUCCESS') {
        setTeams(response.teams || [])
      } else {
        setError(response.message || 'Failed to fetch teams')
      }
    } catch (error) {
      console.error('Error fetching teams:', error)
      setError('Failed to load teams')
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
            <FaSpinner className="animate-spin text-4xl text-purple-500 mx-auto mb-4" />
            <p className="text-purple-300">Loading teams...</p>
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
              onClick={fetchTeams}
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
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bebas text-white mb-2">All Teams</h1>
            <p className="text-purple-300">View all teams in the system</p>
          </motion.div>

          {teams.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-darkBlue-800 rounded-xl p-8 border border-purple-600/20 text-center"
            >
              <FaTrophy className="text-6xl text-purple-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bebas text-white mb-2">No Teams Found</h2>
              <p className="text-purple-300">There are no teams registered in the system yet.</p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {teams.map((team, index) => (
                <motion.div
                  key={team.teamId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20 hover:border-purple-500/40 transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-electricBlue/20 rounded-lg flex items-center justify-center">
                      <FaTrophy className="text-electricBlue text-xl" />
                    </div>
                    <div className="flex items-center space-x-2">
                      <FaUsers className="text-purple-400 text-sm" />
                      <span className="text-purple-300 text-sm">{team.playerCount} Players</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-semibold text-white mb-2">{team.teamName}</h3>
                  <p className="text-electricBlue text-lg font-semibold mb-4">
                    ₹{team.remainingPurse?.toLocaleString()}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FaMoneyBillWave className="text-green-400 text-sm" />
                      <span className="text-purple-300 text-sm">Purse</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <FaUsers className="text-electricBlue text-sm" />
                      <span className="text-purple-300 text-sm">Active</span>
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
              Total Teams: <span className="text-white font-semibold">{teams.length}</span>
            </p>
          </motion.div>
        </div>
      </div>
    </>
  )
}