import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { adminAPI } from '../../services/api'
import NavbarAdmin from '../../components/NavbarAdmin'
import { FaTrophy, FaEdit, FaTrash, FaSpinner, FaCheck, FaTimes } from 'react-icons/fa'

export default function AdminTeamList() {
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingTeam, setEditingTeam] = useState(null)
  const [editForm, setEditForm] = useState({})

  useEffect(() => {
    fetchTeams()
  }, [])

  const fetchTeams = async () => {
    try {
      setLoading(true)
      const response = await adminAPI.getAllTeams()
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

  const handleDeleteTeam = async (teamId) => {
    if (!window.confirm('Are you sure you want to delete this team?')) {
      return
    }

    try {
      const response = await adminAPI.deleteTeam(teamId)
      if (response.status === 'SUCCESS') {
        setTeams(teams.filter(team => team.teamId !== teamId))
        alert('Team deleted successfully')
      } else {
        alert('Failed to delete team: ' + response.message)
      }
    } catch (error) {
      console.error('Error deleting team:', error)
      alert('Failed to delete team')
    }
  }

  const handleEditTeam = (team) => {
    setEditingTeam(team)
    setEditForm({
      name: team.teamName,
      purse: team.remainingPurse,
      playerCount: team.playerCount
    })
  }

  const handleUpdateTeam = async () => {
    try {
      const response = await adminAPI.updateTeam(editingTeam.teamId, editForm)
      if (response.status === 'SUCCESS') {
        setTeams(teams.map(team => 
          team.teamId === editingTeam.teamId 
            ? { ...team, ...editForm }
            : team
        ))
        setEditingTeam(null)
        setEditForm({})
        alert('Team updated successfully')
      } else {
        alert('Failed to update team: ' + response.message)
      }
    } catch (error) {
      console.error('Error updating team:', error)
      alert('Failed to update team')
    }
  }

  const handleCancelEdit = () => {
    setEditingTeam(null)
    setEditForm({})
  }

  if (loading) {
    return (
      <>
        <NavbarAdmin />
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
        <NavbarAdmin />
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
      <NavbarAdmin />
      <div className="min-h-screen bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800 p-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bebas text-white mb-2">Team Management</h1>
            <p className="text-purple-300">Manage all teams in the system</p>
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
                  {editingTeam?.teamId === team.teamId ? (
                    // Edit Form
                    <div className="space-y-4">
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                        className="w-full bg-darkBlue-700 text-white px-3 py-2 rounded-lg border border-purple-500"
                        placeholder="Team Name"
                      />
                      <input
                        type="number"
                        value={editForm.purse}
                        onChange={(e) => setEditForm({...editForm, purse: parseFloat(e.target.value)})}
                        className="w-full bg-darkBlue-700 text-white px-3 py-2 rounded-lg border border-purple-500"
                        placeholder="Purse Amount"
                      />
                      <input
                        type="number"
                        value={editForm.playerCount}
                        onChange={(e) => setEditForm({...editForm, playerCount: parseInt(e.target.value)})}
                        className="w-full bg-darkBlue-700 text-white px-3 py-2 rounded-lg border border-purple-500"
                        placeholder="Player Count"
                      />
                      <div className="flex space-x-2">
                        <button
                          onClick={handleUpdateTeam}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg flex items-center justify-center"
                        >
                          <FaCheck className="mr-2" />
                          Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg flex items-center justify-center"
                        >
                          <FaTimes className="mr-2" />
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Display Mode
                    <>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-electricBlue/20 rounded-lg flex items-center justify-center">
                          <FaTrophy className="text-electricBlue text-xl" />
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-600/20 text-green-400">
                          Active
                        </span>
                      </div>

                      <h3 className="text-xl font-semibold text-white mb-2">{team.teamName}</h3>
                      <p className="text-electricBlue text-lg font-semibold mb-2">
                        ₹{team.remainingPurse?.toLocaleString()}
                      </p>
                      <p className="text-purple-300 text-sm mb-4">
                        {team.playerCount} Players
                      </p>

                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => handleEditTeam(team)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg flex items-center"
                        >
                          <FaEdit className="mr-2" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteTeam(team.teamId)}
                          className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-2 rounded-lg flex items-center"
                        >
                          <FaTrash className="mr-2" />
                          Delete
                        </button>
                      </div>
                    </>
                  )}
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