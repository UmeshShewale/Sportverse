import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { playerAPI } from '../../services/api'
import NavbarPlayer from '../../components/NavbarPlayer'
import { FaUser, FaEdit, FaSave, FaTimes, FaSpinner, FaLock } from 'react-icons/fa'
import { jwtDecode } from 'jwt-decode'

export default function PlayerProfile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({})

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      
      // Debug JWT token
      const token = localStorage.getItem('token')
      if (token) {
        try {
          const decoded = jwtDecode(token)
          console.log('JWT token decoded:', decoded)
          console.log('AccountID from token:', decoded.AccountID)
        } catch (decodeError) {
          console.error('Error decoding JWT token:', decodeError)
        }
      }
      
      // Try my-profile endpoint first
      let response
      try {
        response = await playerAPI.getMyProfile()
        console.log('Player profile API response (my-profile):', response)
      } catch (profileError) {
        console.log('my-profile endpoint failed, trying dashboard endpoint:', profileError)
        // Fallback to dashboard endpoint
        try {
          response = await playerAPI.getDashboard()
          console.log('Player profile API response (dashboard):', response)
        } catch (dashboardError) {
          console.error('Both endpoints failed:', dashboardError)
          throw dashboardError
        }
      }
      
      // Also try debug endpoint to see what's happening
      try {
        const debugResponse = await playerAPI.debugAuth()
        console.log('Debug auth response:', debugResponse)
      } catch (debugError) {
        console.log('Debug endpoint failed:', debugError)
      }
      
      // Also try database check endpoint
      try {
        const dbCheckResponse = await playerAPI.checkDatabase()
        console.log('Database check response:', dbCheckResponse)
      } catch (dbCheckError) {
        console.log('Database check endpoint failed:', dbCheckError)
      }
      
      if (response.status === 'SUCCESS') {
        console.log('Profile data:', response.profile)
        console.log('Profile name:', response.profile.name)
        console.log('Profile email:', response.profile.email)
        console.log('Profile playerId:', response.profile.playerId)
        
        // Ensure we have a valid profile object
        if (!response.profile) {
          console.error('No profile data in response')
          setError('No profile data received')
          return
        }
        
        // Check if profile name is missing and try to get it from JWT token as fallback
        if (!response.profile.name || response.profile.name.trim() === '') {
          console.warn('Profile name is missing, trying to get from JWT token')
          const token = localStorage.getItem('token')
          if (token) {
            try {
              const decoded = jwtDecode(token)
              console.log('JWT decoded for fallback:', decoded)
              // Use email as fallback name if available
              if (decoded.email && decoded.email !== 'admin') {
                response.profile.name = decoded.email.split('@')[0] // Use email prefix as name
                console.log('Using email prefix as fallback name:', response.profile.name)
                
                // Also try to fix the name in the database
                try {
                  const fixResponse = await playerAPI.fixNames()
                  console.log('Fix names response:', fixResponse)
                  if (fixResponse.status === 'SUCCESS') {
                    console.log('Successfully fixed name in database')
                  }
                } catch (fixError) {
                  console.log('Could not fix name in database:', fixError)
                }
              }
            } catch (decodeError) {
              console.error('Error decoding JWT for fallback:', decodeError)
            }
          }
        }
        
        // Final fallback - if still no name, use a default
        if (!response.profile.name || response.profile.name.trim() === '') {
          console.warn('Profile name still missing, using default name')
          response.profile.name = 'Player' // Default fallback name
        }
        
        // Ensure all required fields are present
        if (!response.profile.email) {
          console.warn('Email missing, using fallback')
          const token = localStorage.getItem('token')
          if (token) {
            try {
              const decoded = jwtDecode(token)
              response.profile.email = decoded.email || 'player@example.com'
            } catch (decodeError) {
              response.profile.email = 'player@example.com'
            }
          }
        }
        
        console.log('Final profile name:', response.profile.name)
        console.log('Final profile email:', response.profile.email)
        
        setProfile(response.profile)
        setEditForm({
          sportRole: response.profile.sportRole || 'Batsman',
          experience: response.profile.experience || '',
          achievements: response.profile.achievements || ''
        })
      } else {
        setError(response.message || 'Failed to fetch profile')
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
      setError('Failed to load profile: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    if (profile.status === 'accepted') {
      alert('Profile is locked because you have been accepted by admin. You cannot edit your profile anymore.')
      return
    }
    
    setEditing(true)
  }

  const handleSave = async () => {
    try {
      const response = await playerAPI.updateMyProfile(editForm)
      if (response.status === 'SUCCESS') {
        setProfile({ ...profile, ...editForm })
        setEditing(false)
        alert('Profile updated successfully')
      } else {
        alert('Failed to update profile: ' + response.message)
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      alert('Failed to update profile')
    }
  }

  const handleCancel = () => {
    setEditing(false)
    setEditForm({
      sportRole: profile.sportRole,
      experience: profile.experience || '',
      achievements: profile.achievements || ''
    })
  }

  if (loading) {
    return (
      <>
        <NavbarPlayer />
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
        <NavbarPlayer />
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
      <NavbarPlayer />
      <div className="min-h-screen bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800 p-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bebas text-white mb-2">My Profile</h1>
            <p className="text-purple-300">View and manage your profile details</p>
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
                  <div className="w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center mr-4">
                    <FaUser className="text-purple-400 text-2xl" />
                  </div>
                                     <div>
                     <div className="flex items-center space-x-2">
                       <h2 className="text-2xl font-bebas text-white">{profile.name}</h2>
                       {profile.status === 'accepted' && (
                         <div className="flex items-center text-yellow-400">
                           <FaLock className="text-sm" />
                         </div>
                       )}
                     </div>
                     <p className="text-purple-300">{profile.email}</p>
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Read-only fields */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-purple-300 text-sm font-medium mb-2">
                      Player ID
                    </label>
                    <input
                      type="text"
                      value={profile.playerId}
                      disabled
                      className="w-full bg-darkBlue-700 text-gray-400 px-3 py-2 rounded-lg border border-purple-500/30 cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-purple-300 text-sm font-medium mb-2">
                      Name
                    </label>
                    <input
                      type="text"
                      value={profile.name}
                      disabled
                      className="w-full bg-darkBlue-700 text-gray-400 px-3 py-2 rounded-lg border border-purple-500/30 cursor-not-allowed"
                    />
                  </div>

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

                                     <div>
                     <label className="block text-purple-300 text-sm font-medium mb-2">
                       Status
                     </label>
                     <input
                       type="text"
                       value={profile.status}
                       disabled
                       className="w-full bg-darkBlue-700 text-gray-400 px-3 py-2 rounded-lg border border-purple-500/30 cursor-not-allowed"
                     />
                     <p className="text-xs text-purple-400 mt-1">
                       {profile.status === 'accepted' 
                         ? 'Profile is locked because you have been accepted by admin' 
                         : 'Status is managed by admin only'}
                     </p>
                   </div>



                  <div>
                    <label className="block text-purple-300 text-sm font-medium mb-2">
                      Base Price (₹)
                    </label>
                    <input
                      type="number"
                      value={profile.basePrice}
                      disabled
                      className="w-full bg-darkBlue-700 text-gray-400 px-3 py-2 rounded-lg border border-purple-500/30 cursor-not-allowed"
                    />
                    <p className="text-xs text-purple-400 mt-1">Base price is managed by admin only</p>
                  </div>
                </div>

                {/* Editable fields */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-purple-300 text-sm font-medium mb-2">
                      Sport Role
                    </label>
                    {editing ? (
                      <select
                        value={editForm.sportRole}
                        onChange={(e) => setEditForm({...editForm, sportRole: e.target.value})}
                        className="w-full bg-darkBlue-700 text-white px-3 py-2 rounded-lg border border-purple-500"
                      >
                        <option value="Batsman">Batsman</option>
                        <option value="Bowler">Bowler</option>
                        <option value="Keeper">Keeper</option>
                        <option value="All Rounder">All Rounder</option>
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={profile.sportRole}
                        disabled
                        className="w-full bg-darkBlue-700 text-white px-3 py-2 rounded-lg border border-purple-500/30"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-purple-300 text-sm font-medium mb-2">
                      Experience
                    </label>
                    {editing ? (
                      <textarea
                        value={editForm.experience}
                        onChange={(e) => setEditForm({...editForm, experience: e.target.value})}
                        rows={3}
                        maxLength={500}
                        className="w-full bg-darkBlue-700 text-white px-3 py-2 rounded-lg border border-purple-500 resize-none"
                        placeholder="Describe your playing experience (max 500 characters)"
                      />
                    ) : (
                      <textarea
                        value={profile.experience || 'No experience information provided'}
                        disabled
                        rows={3}
                        className="w-full bg-darkBlue-700 text-white px-3 py-2 rounded-lg border border-purple-500/30 resize-none"
                      />
                    )}
                    {editing && (
                      <p className="text-xs text-purple-400 mt-1">
                        {editForm.experience.length}/500 characters
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-purple-300 text-sm font-medium mb-2">
                      Achievements
                    </label>
                    {editing ? (
                      <textarea
                        value={editForm.achievements}
                        onChange={(e) => setEditForm({...editForm, achievements: e.target.value})}
                        rows={3}
                        maxLength={500}
                        className="w-full bg-darkBlue-700 text-white px-3 py-2 rounded-lg border border-purple-500 resize-none"
                        placeholder="Describe your achievements and awards (max 500 characters)"
                      />
                    ) : (
                      <textarea
                        value={profile.achievements || 'No achievements information provided'}
                        disabled
                        rows={3}
                        className="w-full bg-darkBlue-700 text-white px-3 py-2 rounded-lg border border-purple-500/30 resize-none"
                      />
                    )}
                    {editing && (
                      <p className="text-xs text-purple-400 mt-1">
                        {editForm.achievements.length}/500 characters
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {editing && (
                <div className="flex space-x-4 mt-8">
                  <button
                    onClick={handleSave}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center"
                  >
                    <FaSave className="mr-2" />
                    Save Changes
                  </button>
                  <button
                    onClick={handleCancel}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg flex items-center"
                  >
                    <FaTimes className="mr-2" />
                    Cancel
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </>
  )
}