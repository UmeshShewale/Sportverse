import { BrowserRouter, Route, Routes } from 'react-router-dom'
import ProtectedRoute from '../components/ProtectedRoute'
import AdminDashboard from '../pages/Admin/AdminDashboard'
import AdminPlayerList from '../pages/Admin/AdminPlayerList'
import AdminTeamList from '../pages/Admin/AdminTeamList'
import AuctionHistory from '../pages/Admin/AuctionHistory'
import LiveBidding from '../pages/Admin/LiveBidding'
import LandingPage from '../pages/LandingPage'
import Login from '../pages/Login'
import PlayerDashboard from '../pages/Player/PlayerDashboard'
import PlayerProfile from '../pages/Player/PlayerProfile'
import PlayerList from '../pages/Player/PlayerList'
import PlayerTeamList from '../pages/Player/TeamList'
import PlayerAuctionHistory from '../pages/Player/AuctionHistory'

import Register from '../pages/Register'
import AboutUs from '../pages/AboutUs'

import TeamProfile from '../pages/Team/TeamProfile'
import TeamPlayerList from '../pages/Team/TeamPlayerList'
import TeamMyPlayers from '../pages/Team/TeamMyPlayers'
import TeamTeamList from '../pages/Team/TeamList'
import TeamAuctionHistory from '../pages/Team/AuctionHistory'
import TeamBidding from '../pages/Team/TeamBidding'

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/about" element={<AboutUs />} />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/player-list"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <AdminPlayerList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/team-list"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <AdminTeamList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/auction-history"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <AuctionHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/live-bidding"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <LiveBidding />
            </ProtectedRoute>
          }
        />

        {/* Player Routes */}
        <Route
          path="/player/dashboard"
          element={
            <ProtectedRoute allowedRoles={["Player"]}>
              <PlayerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/player/profile"
          element={
            <ProtectedRoute allowedRoles={["Player"]}>
              <PlayerProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/player/player-list"
          element={
            <ProtectedRoute allowedRoles={["Player"]}>
              <PlayerList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/player/team-list"
          element={
            <ProtectedRoute allowedRoles={["Player"]}>
              <PlayerTeamList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/player/auction-history"
          element={
            <ProtectedRoute allowedRoles={["Player"]}>
              <PlayerAuctionHistory />
            </ProtectedRoute>
          }
        />


        {/* Team Routes */}
        <Route
          path="/team/profile"
          element={
            <ProtectedRoute allowedRoles={["Team"]}>
              <TeamProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team/player-list"
          element={
            <ProtectedRoute allowedRoles={["Team"]}>
              <TeamPlayerList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team/my-players"
          element={
            <ProtectedRoute allowedRoles={["Team"]}>
              <TeamMyPlayers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team/team-list"
          element={
            <ProtectedRoute allowedRoles={["Team"]}>
              <TeamTeamList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team/auction-history"
          element={
            <ProtectedRoute allowedRoles={["Team"]}>
              <TeamAuctionHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team/bidding"
          element={
            <ProtectedRoute allowedRoles={["Team"]}>
              <TeamBidding />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes