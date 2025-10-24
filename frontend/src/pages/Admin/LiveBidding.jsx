import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import WebSocketService from '../../services/websocket';
import { liveBiddingAPI } from '../../services/api';
import { toast } from 'react-toastify';
import NavbarAdmin from '../../components/NavbarAdmin';
import { FaPlay, FaClock, FaTrophy, FaUser, FaMoneyBillWave } from 'react-icons/fa';

const LiveBidding = () => {
  const navigate = useNavigate();
  const [eligiblePlayers, setEligiblePlayers] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [currentAuction, setCurrentAuction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [countdown, setCountdown] = useState(null);

  // Format time display
  const formatTime = (seconds) => {
    if (!seconds) return { minutes: '00', seconds: '00' };
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return {
      minutes: mins.toString().padStart(2, '0'),
      seconds: secs.toString().padStart(2, '0')
    };
  };

  // Initialize WebSocket connection
  useEffect(() => {
    const initWebSocket = async () => {
      try {
        console.log('Initializing WebSocket connection for admin...');
        await WebSocketService.connect();
        console.log('WebSocket connected successfully');
        
        // Subscribe to auction updates
        WebSocketService.subscribeToAuctionUpdates((message) => {
          console.log('Auction update received:', message);
          setCurrentAuction(message);
        });
        
        // Subscribe to auction countdown
        WebSocketService.subscribeToAuctionCountdown((message) => {
          console.log('Countdown update received:', message);
          setCountdown(message.timeRemaining);
        });
        
        // Subscribe to auction start
        WebSocketService.subscribeToAuctionStart((message) => {
          console.log('Auction start received:', message);
          setCurrentAuction(message);
          toast.success(`Auction started for ${message.playerName}`);
        });
        
        // Subscribe to auction stop
        WebSocketService.subscribeToAuctionStop((message) => {
          console.log('Auction stop received:', message);
          setCurrentAuction(null);
          setCountdown(null);
          toast.info(`Auction ended for player ID: ${message.playerId}`);
          // fetchAuctionHistory(); // Removed as per edit hint
        });
        
        // Subscribe to errors
        WebSocketService.subscribeToErrors((error) => {
          console.error('WebSocket Error:', error);
          toast.error(`WebSocket Error: ${error.error}`);
        });
        
        console.log('All WebSocket subscriptions set up successfully');
      } catch (error) {
        console.error('Failed to connect to WebSocket:', error);
        setError('Failed to connect to WebSocket. Please refresh the page.');
      }
    };

    initWebSocket();
    fetchEligiblePlayers();
    // fetchAuctionHistory(); // Removed as per edit hint

    return () => {
      WebSocketService.disconnect();
    };
  }, []);

  // Fetch eligible players
  const fetchEligiblePlayers = async () => {
    try {
      setLoading(true);
      const response = await liveBiddingAPI.getEligiblePlayers();
      console.log('Eligible players response:', response);
      
      if (response.status === 'SUCCESS') {
        setEligiblePlayers(response.data || []);
      } else {
        setError(response.message || 'Failed to fetch eligible players');
        toast.error(response.message || 'Failed to fetch eligible players');
      }
    } catch (error) {
      console.error('Error fetching eligible players:', error);
      setError('Failed to fetch eligible players. Please try again.');
      toast.error('Failed to fetch eligible players. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Start auction for selected player
  const startAuction = () => {
    if (!selectedPlayer) {
      toast.error('Please select a player first');
      return;
    }

    console.log('Starting auction for player:', selectedPlayer);
    console.log('WebSocket connected:', WebSocketService.isConnected());
    
    const success = WebSocketService.startAuction(selectedPlayer.playerId);
    console.log('Start auction result:', success);
    
    if (!success) {
      toast.error('Failed to send start auction command');
    } else {
      toast.info('Auction start command sent successfully');
    }
  };

  if (loading) {
    return (
      <>
        <NavbarAdmin />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
            <p className="text-purple-300">Loading live bidding...</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <NavbarAdmin />
        <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <p className="text-rose-400 mb-4">{error}</p>
          <button 
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <NavbarAdmin />
      <div className="min-h-screen bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bebas text-white mb-2">Live Bidding Management</h1>
            <p className="text-purple-300">Control and monitor live auctions</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Player Selection and Auction Controls */}
            <div className="bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20">
              <h2 className="text-2xl font-bebas text-white mb-6 flex items-center">
                <FaUser className="mr-3 text-purple-400" />
                Select Player for Auction
              </h2>
              
              {eligiblePlayers.length === 0 ? (
                <div className="text-center py-8">
                  <FaUser className="text-6xl text-purple-400 mx-auto mb-4" />
                  <p className="text-purple-300">No eligible players available for auction</p>
                  <p className="text-purple-400 text-sm mt-2">Players must be accepted by admin to be eligible</p>
                </div>
              ) : (
                <div className="mb-6">
                  <select 
                    className="w-full p-3 border border-purple-600/30 rounded-lg bg-darkBlue-700 text-white focus:border-purple-500 focus:outline-none"
                    value={selectedPlayer ? selectedPlayer.playerId : ''}
                    onChange={(e) => {
                      const playerId = parseInt(e.target.value);
                      const player = eligiblePlayers.find(p => p.playerId === playerId);
                      setSelectedPlayer(player);
                    }}
                  >
                    <option value="">Select a player</option>
                    {eligiblePlayers.map(player => (
                      <option key={player.playerId} value={player.playerId}>
                        {player.account?.name || `Player ${player.playerId}`} - {player.sportRole} (Base: ₹{player.basePrice?.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              
              {selectedPlayer && (
                <div className="bg-darkBlue-700 p-6 rounded-lg border border-purple-600/30 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold text-white">
                      {selectedPlayer.account?.name || `Player ${selectedPlayer.playerId}`}
                    </h3>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-600/20 text-green-400">
                      Accepted
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-purple-300 text-sm">Role</p>
                      <p className="text-white font-semibold">{selectedPlayer.sportRole}</p>
                    </div>
                    <div>
                      <p className="text-purple-300 text-sm">Base Price</p>
                      <p className="text-electricBlue font-semibold">₹{selectedPlayer.basePrice?.toLocaleString() || '1,00,00,000'}</p>
                    </div>
                  </div>
                  
                  {selectedPlayer.experience && (
                    <div className="mb-3">
                      <p className="text-purple-300 text-sm">Experience</p>
                      <p className="text-white text-sm">{selectedPlayer.experience}</p>
                    </div>
                  )}
                  
                  {selectedPlayer.achievements && (
                    <div>
                      <p className="text-purple-300 text-sm">Achievements</p>
                      <p className="text-white text-sm">{selectedPlayer.achievements}</p>
                    </div>
                  )}
                </div>
              )}
              
              <div className="flex items-center space-x-4">
                <button 
                  className="flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed"
                  onClick={startAuction}
                  disabled={!selectedPlayer || currentAuction}
                >
                  <FaPlay className="mr-2" />
                  Start Auction
                </button>
                
                {currentAuction && (
                  <div className="bg-purple-600/20 px-4 py-3 rounded-lg border border-purple-500/30">
                    <div className="flex items-center space-x-2">
                      <FaClock className="text-purple-400" />
                      <span className="text-white font-semibold">
                        {countdown ? `${Math.floor(countdown / 60)}:${(countdown % 60).toString().padStart(2, '0')}` : 'Active'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Right Column - Current Auction Status */}
            <div className="bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20">
              <h2 className="text-2xl font-bebas text-white mb-6 flex items-center">
                <FaTrophy className="mr-3 text-purple-400" />
                Current Auction Status
              </h2>
              
              {currentAuction ? (
                <div className="space-y-6">
                  <div className="bg-purple-600/20 p-6 rounded-lg border border-purple-500/30">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xl font-semibold text-white">{currentAuction.playerName}</h3>
                      <div className="flex items-center space-x-2">
                        <FaClock className="text-purple-400" />
                        <span className="bg-purple-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                          {countdown ? `${Math.floor(countdown / 60)}:${(countdown % 60).toString().padStart(2, '0')}` : 'Active'}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-purple-300 text-sm">Role</p>
                        <p className="text-white font-semibold">{currentAuction.sportRole}</p>
                      </div>
                      <div>
                        <p className="text-purple-300 text-sm">Base Price</p>
                        <p className="text-electricBlue font-semibold">₹{currentAuction.basePrice?.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Timer Display */}
                  <div className="bg-blue-600/20 p-6 rounded-lg border border-blue-500/30">
                    <h3 className="font-semibold text-white mb-4 flex items-center">
                      <FaClock className="mr-2 text-blue-400" />
                      Auction Timer
                    </h3>
                    <div className="flex justify-center items-center space-x-4">
                      <div className="bg-darkBlue-700 rounded-lg p-4 text-center">
                        <div className="text-3xl font-bold text-white">{formatTime(countdown).minutes}</div>
                        <div className="text-purple-300 text-sm">Minutes</div>
                      </div>
                      <div className="text-2xl font-bold text-white">:</div>
                      <div className="bg-darkBlue-700 rounded-lg p-4 text-center">
                        <div className="text-3xl font-bold text-white">{formatTime(countdown).seconds}</div>
                        <div className="text-purple-300 text-sm">Seconds</div>
                      </div>
                    </div>
                    <div className="text-center mt-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        countdown && countdown > 0 ? 'bg-green-600/20 text-green-400' : 'bg-gray-600/20 text-gray-400'
                      }`}>
                        {countdown && countdown > 0 ? 'Active' : 'Completed'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="bg-green-600/20 p-6 rounded-lg border border-green-500/30">
                    <h3 className="font-semibold text-white mb-3 flex items-center">
                      <FaMoneyBillWave className="mr-2 text-green-400" />
                      Current Highest Bid
                    </h3>
                    <div className="flex justify-between items-center">
                      <p className="text-3xl font-bold text-green-400">
                        ₹{currentAuction.highestBid ? currentAuction.highestBid.toLocaleString() : currentAuction.basePrice?.toLocaleString()}
                      </p>
                      <p className="text-purple-300">
                        {currentAuction.highestBidder ? `by ${currentAuction.highestBidder}` : 'No bids yet'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-sm text-purple-300 space-y-1">
                    <p>Auction ID: {currentAuction.playerId}</p>
                    <p>Started at: {new Date(currentAuction.bidTime).toLocaleTimeString()}</p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <FaTrophy className="text-6xl text-purple-400 mx-auto mb-4" />
                  <p className="text-purple-300">No active auction</p>
                  <p className="text-purple-400 text-sm mt-2">Select a player and start an auction</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LiveBidding;