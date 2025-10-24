import axios from 'axios'
import { jwtDecode } from 'jwt-decode'

const API_BASE_URL = '/api'  // Using proxy approach

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  // Admin login
  adminLogin: async (credentials) => {
    const response = await api.post('/auth/admin/login', credentials)
    return response.data
  },

  // Player/Team login
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials)
    return response.data
  },

  // Player registration
  registerPlayer: async (playerData) => {
    const response = await api.post('/auth/register-player', playerData)
    return response.data
  },

  // Team registration
  registerTeam: async (teamData) => {
    const response = await api.post('/auth/register-team', teamData)
    return response.data
  },
}

// Admin API
export const adminAPI = {
  // Dashboard
  getDashboard: async () => {
    const response = await api.get('/admin/dashboard')
    return response.data
  },

  // Player management
  getAllPlayers: async () => {
    const response = await api.get('/admin/all-players')
    return response.data
  },

  getAcceptedPlayers: async () => {
    const response = await api.get('/admin/accepted-players')
    return response.data
  },

  updatePlayerStatus: async (playerId, status) => {
    const response = await api.post('/admin/update-player-status', {
      playerId,
      status
    })
    return response.data
  },

  // Delete player
  deletePlayer: async (playerId) => {
    const response = await api.delete(`/admin/delete-player/${playerId}`)
    return response.data
  },

  // Update player
  updatePlayer: async (playerId, updates) => {
    const response = await api.put(`/admin/update-player/${playerId}`, updates)
    return response.data
  },

  // Team management
  getAllTeams: async () => {
    const response = await api.get('/admin/all-teams')
    return response.data
  },

  // Delete team
  deleteTeam: async (teamId) => {
    const response = await api.delete(`/admin/delete-team/${teamId}`)
    return response.data
  },

  // Update team
  updateTeam: async (teamId, updates) => {
    const response = await api.put(`/admin/update-team/${teamId}`, updates)
    return response.data
  },

  // Auction history
  getAuctionHistory: async () => {
    const response = await api.get('/admin/auction-history')
    return response.data
  },
}

// Player API
export const playerAPI = {
  // Dashboard
  getDashboard: async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('No token found')
    }
    
    try {
      const decoded = jwtDecode(token)
      const playerId = decoded.AccountID
      const response = await api.get(`/player/dashboard?playerId=${playerId}`)
      return response.data
    } catch (error) {
      console.error('Error decoding token for dashboard:', error)
      throw error
    }
  },

  // Player lists
  getAllPlayers: async () => {
    const response = await api.get('/player/all-players')
    return response.data
  },

  getAllTeams: async () => {
    const response = await api.get('/player/all-teams')
    return response.data
  },

  // Auction history
  getAuctionHistory: async () => {
    const response = await api.get('/player/auction-history')
    return response.data
  },

  // Profile management
  getMyProfile: async () => {
    const response = await api.get('/player/my-profile')
    return response.data
  },

  // Debug method
  debugAuth: async () => {
    const response = await api.get('/player/debug')
    return response.data
  },

  // Database check method
  checkDatabase: async () => {
    const response = await api.get('/player/db-check')
    return response.data
  },

  // Fix names method
  fixNames: async () => {
    const response = await api.post('/player/fix-names')
    return response.data
  },

  updateMyProfile: async (updates) => {
    const response = await api.put('/player/update-profile', updates)
    return response.data
  },
}

// Team API
export const teamAPI = {
  // Dashboard
  getDashboard: async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('No token found')
    }
    
    try {
      const decoded = jwtDecode(token)
      const teamId = decoded.AccountID
      const response = await api.get(`/team/dashboard?teamId=${teamId}`)
      return response.data
    } catch (error) {
      console.error('Error decoding token for dashboard:', error)
      throw error
    }
  },

  // Player lists
  getAllPlayers: async () => {
    const response = await api.get('/team/all-players')
    return response.data
  },

  getAllTeams: async () => {
    const response = await api.get('/team/all-teams')
    return response.data
  },

  // Get team's players
  getTeamPlayers: async () => {
    const response = await api.get('/team/my-players')
    return response.data
  },

  // Get team's purchased players (more specific)
  getTeamPurchasedPlayers: async (teamId) => {
    const response = await api.get(`/team/purchased-players/${teamId}`)
    return response.data
  },

  // Profile management
  getMyProfile: async () => {
    const response = await api.get('/team/my-profile')
    return response.data
  },

  updateMyProfile: async (updates) => {
    // Remove purse from updates since it's read-only
    const { purse, ...allowedUpdates } = updates
    const response = await api.put('/team/update-profile', allowedUpdates)
    return response.data
  },
}

// Live Bidding API
export const liveBiddingAPI = {
  // Start auction
  startAuction: async (playerId) => {
    const response = await api.post(`/live-bidding/start-auction/${playerId}`)
    return response.data
  },

  // Place bid
  placeBid: async (bidData) => {
    const response = await api.post('/live-bidding/place-bid', bidData)
    return response.data
  },

  // Get active auctions
  getActiveAuctions: async () => {
    const response = await api.get('/live-bidding/active-auctions')
    return response.data
  },

  // Get auction status
  getAuctionStatus: async (playerId) => {
    const response = await api.get(`/live-bidding/auction-status/${playerId}`)
    return response.data
  },

  // Stop auction
  stopAuction: async (playerId) => {
    const response = await api.post(`/live-bidding/stop-auction/${playerId}`)
    return response.data
  },

  // Get eligible players
  getEligiblePlayers: async () => {
    const response = await api.get('/live-bidding/eligible-players')
    return response.data
  },

  // Get auction history
  getAuctionHistory: async () => {
    const response = await api.get('/live-bidding/history')
    return response.data
  },

  // Get all auction history
  getAllAuctionHistory: async () => {
    const response = await api.get('/live-bidding/history/all')
    return response.data
  },

  // Get team auction history
  getTeamAuctionHistory: async (teamId) => {
    const response = await api.get(`/live-bidding/history/team/${teamId}`)
    return response.data
  },

  // Get team profile
  getTeamProfile: async (teamId) => {
    const response = await api.get(`/team/profile/${teamId}`)
    return response.data
  },
}

// Auction API
export const auctionAPI = {
  // Create auction
  createAuction: async (auctionData) => {
    const response = await api.post('/auctions', auctionData)
    return response.data
  },

  // Get all auctions
  getAllAuctions: async () => {
    const response = await api.get('/auctions')
    return response.data
  },

  // Get auction by ID
  getAuctionById: async (auctionId) => {
    const response = await api.get(`/auctions/${auctionId}`)
    return response.data
  },

  // Get auctions by player
  getAuctionsByPlayer: async (playerId) => {
    const response = await api.get(`/auctions/player/${playerId}`)
    return response.data
  },

  // Get auctions by team
  getAuctionsByTeam: async (teamId) => {
    const response = await api.get(`/auctions/team/${teamId}`)
    return response.data
  },

  // Get top bid for player
  getTopBidForPlayer: async (playerId) => {
    const response = await api.get(`/auctions/player/${playerId}/top-bid`)
    return response.data
  },

  // Get auctions by price range
  getAuctionsByPriceRange: async (minPrice, maxPrice) => {
    const response = await api.get(`/auctions/price-range?minPrice=${minPrice}&maxPrice=${maxPrice}`)
    return response.data
  },

  // Get auctions above price
  getAuctionsAbovePrice: async (price) => {
    const response = await api.get(`/auctions/above-price?price=${price}`)
    return response.data
  },

  // Get auctions above average
  getAuctionsAboveAverage: async () => {
    const response = await api.get('/auctions/above-average')
    return response.data
  },

  // Update auction price
  updateAuctionPrice: async (auctionId, newPrice) => {
    const response = await api.put(`/auctions/${auctionId}/price?newPrice=${newPrice}`)
    return response.data
  },

  // Delete auction
  deleteAuction: async (auctionId) => {
    const response = await api.delete(`/auctions/${auctionId}`)
    return response.data
  },
}

export default api 