import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { teamAPI } from '../../services/api'
import NavbarTeam from '../../components/NavbarTeam'
import { FaTrophy, FaSpinner } from 'react-icons/fa'

export default function TeamProfile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const response = await teamAPI.getMyProfile()
      if (response.status === 'SUCCESS') {
        setProfile(response.profile)
      } else {
        setError(response.message || 'Failed to fetch profile')
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
      setError('Failed to load profile')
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
            <p className="text-purple-300">Loading profile...</p>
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
              onClick={fetchProfile}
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
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bebas text-white mb-2">My Team Profile</h1>
            <p className="text-purple-300">View your team profile details</p>
          </motion.div>

          {profile && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-darkBlue-800 rounded-xl p-8 border border-purple-600/20"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <div className="w-16 h-16 bg-electricBlue/20 rounded-full flex items-center justify-center mr-4">
                    <FaTrophy className="text-electricBlue text-2xl" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bebas text-white">{profile.name}</h2>
                    <p className="text-purple-300">{profile.email}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Team ID */}
                <div>
                  <label className="block text-purple-300 text-sm font-medium mb-2">
                    Team ID
                  </label>
                  <input
                    type="text"
                    value={profile.teamId}
                    disabled
                    className="w-full bg-darkBlue-700 text-gray-400 px-3 py-2 rounded-lg border border-purple-500/30 cursor-not-allowed"
                  />
                </div>

                {/* Team Name */}
                <div>
                  <label className="block text-purple-300 text-sm font-medium mb-2">
                    Team Name
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    disabled
                    className="w-full bg-darkBlue-700 text-gray-400 px-3 py-2 rounded-lg border border-purple-500/30 cursor-not-allowed"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-purple-300 text-sm font-medium mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={profile.email}
                    disabled
                    className="w-full bg-darkBlue-700 text-gray-400 px-3 py-2 rounded-lg border border-purple-500/30 cursor-not-allowed"
                  />
                </div>

                {/* Purse Amount */}
                <div>
                  <label className="block text-purple-300 text-sm font-medium mb-2">
                    Purse Amount (₹)
                  </label>
                                      <input
                      type="number"
                      value={profile.purse || 1000000000}
                      disabled
                      className="w-full bg-darkBlue-700 text-gray-400 px-3 py-2 rounded-lg border border-purple-500/30 cursor-not-allowed"
                    />
                    <p className="text-xs text-purple-400 mt-1">Purse amount is fixed at ₹100 crore and cannot be modified</p>
                </div>

                {/* Player Count */}
                <div>
                  <label className="block text-purple-300 text-sm font-medium mb-2">
                    Player Count
                  </label>
                  <input
                    type="number"
                    value={profile.playerCount}
                    disabled
                    className="w-full bg-darkBlue-700 text-gray-400 px-3 py-2 rounded-lg border border-purple-500/30 cursor-not-allowed"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </>
  )
}