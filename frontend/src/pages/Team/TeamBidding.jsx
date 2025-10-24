import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import WebSocketService from '../../services/websocket';
import { liveBiddingAPI, teamAPI } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import NavbarTeam from '../../components/NavbarTeam';
import { FaPlay, FaStop, FaClock, FaTrophy, FaUser, FaMoneyBillWave, FaUsers, FaCrown, FaGavel } from 'react-icons/fa';

const TeamBidding = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [teamProfile, setTeamProfile] = useState(null);
  const [currentAuction, setCurrentAuction] = useState(null);
  const [bidAmount, setBidAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [auctionHistory, setAuctionHistory] = useState([]);
  const [teamAuctions, setTeamAuctions] = useState([]);
  const [currentPurse, setCurrentPurse] = useState(null);

  // Initialize WebSocket connection
  useEffect(() => {
    const initWebSocket = async () => {
      try {
        console.log('Initializing WebSocket connection for team...');
        await WebSocketService.connect();
        console.log('WebSocket connected successfully');
        
        // Subscribe to auction updates
        WebSocketService.subscribeToAuctionUpdates((message) => {
          console.log('Auction update received:', message);
          setCurrentAuction(message);
          // Set initial bid amount to current highest bid + ₹20,000
          if (message && message.highestBid) {
            const nextBid = parseFloat(message.highestBid) + 20000;
            setBidAmount(nextBid.toString());
          } else if (message && message.basePrice) {
            setBidAmount(message.basePrice.toString());
          }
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
          toast.info(`Auction started for ${message.playerName}`);
          // Set initial bid amount to base price
          if (message && message.basePrice) {
            setBidAmount(message.basePrice.toString());
          }
        });
        
        // Subscribe to auction stop
        WebSocketService.subscribeToAuctionStop((message) => {
          console.log('Auction stop received:', message);
          setCurrentAuction(null);
          setBidAmount('');
          setCountdown(null);
          toast.info(`Auction ended for ${message.playerName}`);
          fetchTeamAuctions();
          // Refresh team profile to get updated purse amount
          fetchTeamProfile();
        });
        
        // Subscribe to personal bid responses
        if (user && user.id) {
          WebSocketService.subscribeToBidResponse(user.id, (message) => {
            console.log('Bid response received:', message);
            if (message.status === 'success') {
              // Update purse amount if bid was successful
              if (message.bidAmount && currentPurse) {
                setCurrentPurse(prevPurse => prevPurse - message.bidAmount);
              }
              toast.success(message.message);
            } else {
              toast.error(message.message);
            }
          });
        }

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
    fetchTeamProfile();
    fetchAuctionHistory();
    fetchTeamAuctions();

    return () => {
      WebSocketService.disconnect();
    };
  }, [user]);

  // Fetch team profile
  const fetchTeamProfile = async () => {
    try {
      setLoading(true);
      const response = await teamAPI.getMyProfile();
      if (response.status === 'SUCCESS') {
        setTeamProfile(response.profile);
        setCurrentPurse(response.profile.purse);
        console.log('Team profile fetched successfully:', response.profile);
      } else {
        setError('Failed to fetch team profile');
      }
    } catch (error) {
      console.error('Error fetching team profile:', error);
      setError('Failed to fetch team profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch auction history
  const fetchAuctionHistory = async () => {
    try {
      const response = await liveBiddingAPI.getAuctionHistory();
      if (response.status === 'SUCCESS') {
        setAuctionHistory(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching auction history:', error);
    }
  };

  // Fetch team's auction history
  const fetchTeamAuctions = async () => {
    if (!user || !user.id) return;
    
    try {
      const response = await liveBiddingAPI.getTeamAuctionHistory(user.id);
      if (response.status === 'SUCCESS') {
        setTeamAuctions(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching team auctions:', error);
    }
  };

  // Place a bid
  const placeBid = () => {
    if (!currentAuction) {
      toast.error('No active auction to bid on');
      return;
    }
    if (!bidAmount || !user || !user.id) {
      toast.error('Cannot place bid at this time');
      return;
    }

    // Validate bid amount
    const bidValue = parseFloat(bidAmount);
    const currentBid = currentAuction.highestBid 
      ? parseFloat(currentAuction.highestBid) 
      : parseFloat(currentAuction.basePrice);

    if (bidValue <= currentBid) {
      toast.error(`Bid must be greater than current bid (₹${currentBid.toLocaleString()})`);
      return;
    }

    // Check if team has enough purse
    if (currentPurse && bidValue > currentPurse) {
      toast.error(`Insufficient funds. Your purse balance is ₹${currentPurse?.toLocaleString()}`);
      return;
    }

    // Also check against teamProfile.purse as backup
    if (teamProfile && teamProfile.purse && bidValue > teamProfile.purse) {
      toast.error(`Insufficient funds. Your purse balance is ₹${teamProfile.purse?.toLocaleString()}`);
      return;
    }

    // Check if team has reached player limit
    if (teamProfile && teamProfile.playerCount >= 25) {
      toast.error('You have reached the maximum player limit (25)');
      return;
    }

    console.log('Placing bid:', {
      playerId: currentAuction.playerId,
      teamId: user.id,
      bidAmount: bidValue
    });

    // Send bid via WebSocket
    const success = WebSocketService.sendBid({
      playerId: currentAuction.playerId,
      teamId: user.id,
      bidAmount: bidValue
    });

    if (!success) {
      toast.error('Failed to send bid. Please try again.');
    } else {
      // Update purse amount after successful bid
      setCurrentPurse(prevPurse => prevPurse - bidValue);
      toast.info('Bid sent successfully!');
    }
  };

  // Increment bid by ₹20,000
  const incrementBid = () => {
    if (!currentAuction) {
      toast.error('No active auction to bid on');
      return;
    }
    if (!bidAmount) return;
    const currentValue = parseFloat(bidAmount);
    setBidAmount((currentValue + 20000).toString());
  };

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

  if (loading) {
    return (
      <>
        <NavbarTeam />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
            <p className="text-purple-300">Loading team bidding...</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <NavbarTeam />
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
      <NavbarTeam />
      <div className="min-h-screen bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bebas text-white mb-2">Live Bidding Dashboard</h1>
            <p className="text-purple-300">Participate in live auctions and acquire players</p>
            {teamProfile && (
              <p className="text-purple-400 text-lg mt-2">
                <span className="font-semibold">Team:</span> {teamProfile.name}
              </p>
            )}
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Team Info */}
            <div className="bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20">
              <h2 className="text-2xl font-bebas text-white mb-6 flex items-center">
                <FaUsers className="mr-3 text-purple-400" />
                Team Information
                {teamProfile && (
                  <span className="ml-3 text-lg text-purple-300 font-normal">
                    - {teamProfile.name}
                  </span>
                )}
              </h2>
              
              {teamProfile ? (
                <div className="space-y-6">
                  <div className="bg-purple-600/20 p-6 rounded-lg border border-purple-500/30">
                    <h3 className="text-xl font-semibold text-white mb-4">{teamProfile.name || user?.name || 'Team'}</h3>
                    <div className="grid grid-cols-2 gap-32">
                      <div>
                        <p className="text-purple-300 text-sm mb-2">Purse Balance</p>
                        <p className="text-3xl font-bold text-electricBlue">₹{currentPurse?.toLocaleString() || teamProfile.purse?.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-purple-300 text-sm mb-2">Players</p>
                        <p className="text-2xl font-bold text-green-400">{teamProfile.playerCount}/25</p>
                      </div>
                    </div>
                  </div>
                  

                </div>
              ) : (
                <div className="text-center py-8">
                  <FaUsers className="text-6xl text-purple-400 mx-auto mb-4" />
                  <p className="text-purple-300">Team profile not available</p>
                </div>
              )}
              
              {/* Show message when no active auction */}
              {!currentAuction && (
                <div className="bg-blue-600/20 p-4 rounded-lg border border-blue-500/30 mt-6">
                  <div className="text-center">
                    <FaClock className="text-2xl text-blue-400 mx-auto mb-2" />
                    <p className="text-blue-300 text-sm">Team information will be displayed during live bidding</p>
                    <p className="text-blue-400 text-xs mt-1">Wait for admin to start an auction</p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Middle and Right Columns - Current Auction */}
            <div className="lg:col-span-2 bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20">
              <h2 className="text-2xl font-bebas text-white mb-6 flex items-center">
                <FaGavel className="mr-3 text-purple-400" />
                Current Auction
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
                        {currentAuction.highestBidder ? (
                          currentAuction.highestBidder === user?.name ? 
                            <span className="text-green-400 font-semibold">Your bid</span> : 
                            `by ${currentAuction.highestBidder}`
                        ) : 'No bids yet'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-darkBlue-700 p-6 rounded-lg border border-purple-600/30">
                    <h3 className="font-semibold text-white mb-4 flex items-center">
                      <FaGavel className="mr-2" />
                      Place Your Bid
                      {!currentAuction && (
                        <span className="ml-2 text-xs text-gray-400">(No active auction)</span>
                      )}
                    </h3>
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-3 text-purple-300">₹</span>
                        <input
                          type="number"
                          className={`w-full pl-8 pr-3 py-3 border rounded-lg transition-all duration-300 ${
                            currentAuction 
                              ? 'border-purple-600/30 bg-darkBlue-600 text-white focus:border-purple-500 focus:outline-none' 
                              : 'border-gray-600/30 bg-gray-700 text-gray-400 cursor-not-allowed'
                          }`}
                          value={bidAmount}
                          onChange={(e) => setBidAmount(e.target.value)}
                          step="20000"
                          min={currentAuction?.highestBid ? 
                            parseFloat(currentAuction.highestBid) + 20000 : 
                            parseFloat(currentAuction?.basePrice || 0)}
                          disabled={!currentAuction}
                        />
                      </div>
                      
                      <button 
                        className={`px-4 py-2 rounded-lg transition-all duration-300 ${
                          currentAuction 
                            ? 'bg-purple-600 hover:bg-purple-700 text-white' 
                            : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        }`}
                        onClick={incrementBid}
                        disabled={!currentAuction}
                      >
                        +
                      </button>
                    </div>
                    
                    <button 
                      className={`w-full px-6 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center ${
                        currentAuction && bidAmount && 
                        (!teamProfile || parseFloat(bidAmount) <= teamProfile.purse) &&
                        (!teamProfile || teamProfile.playerCount < 25)
                          ? 'bg-green-600 hover:bg-green-700 text-white' 
                          : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      }`}
                      onClick={placeBid}
                      disabled={!currentAuction || !bidAmount || 
                        (teamProfile && parseFloat(bidAmount) > teamProfile.purse) ||
                        (teamProfile && teamProfile.playerCount >= 25)}
                    >
                      <FaGavel className="mr-2" />
                      Place Bid
                    </button>
                    
                    {teamProfile && teamProfile.playerCount >= 25 && (
                      <p className="text-rose-400 mt-2 text-sm text-center">You have reached the maximum player limit (25)</p>
                    )}
                    
                    {!currentAuction && (
                      <p className="text-gray-400 mt-2 text-sm text-center">Wait for an auction to start before you can place bids</p>
                    )}
                    
                    {teamProfile && parseFloat(bidAmount) > teamProfile.purse && (
                      <p className="text-rose-400 mt-2 text-sm text-center">Bid amount exceeds your available purse</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <FaGavel className="text-6xl text-purple-400 mx-auto mb-4" />
                  <p className="text-purple-300 mb-2">No active auction at the moment</p>
                  <p className="text-purple-400 text-sm">Wait for the admin to start an auction</p>
                  <div className="mt-6 bg-blue-600/20 p-4 rounded-lg border border-blue-500/30">
                    <div className="text-center">
                      <FaClock className="text-2xl text-blue-400 mx-auto mb-2" />
                      <p className="text-blue-300 text-sm">Live bidding information will appear here</p>
                      <p className="text-blue-400 text-xs mt-1">When an auction starts, you'll see player details and bidding options</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Auction History */}
          <div className="mt-12 bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20">
            <h2 className="text-2xl font-bebas text-white mb-6">Recent Auction History</h2>
            
            {auctionHistory.length === 0 ? (
              <div className="text-center py-8">
                <FaTrophy className="text-6xl text-purple-400 mx-auto mb-4" />
                <p className="text-purple-300">No auction history available</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-purple-600/30">
                      <th className="py-3 px-6 text-left text-purple-300 font-semibold">Player</th>
                      <th className="py-3 px-6 text-left text-purple-300 font-semibold">Role</th>
                      <th className="py-3 px-6 text-left text-purple-300 font-semibold">Team</th>
                      <th className="py-3 px-6 text-right text-purple-300 font-semibold">Final Price</th>
                      <th className="py-3 px-6 text-center text-purple-300 font-semibold">Date & Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auctionHistory.slice(0, 10).map((auction, index) => (
                      <tr key={index} className={`border-b border-purple-600/20 hover:bg-purple-600/10 ${auction.teamId === user?.id ? 'bg-green-600/10' : ''}`}>
                        <td className="py-3 px-6 text-left text-white">{auction.playerName}</td>
                        <td className="py-3 px-6 text-left text-purple-300">{auction.sportRole}</td>
                        <td className="py-3 px-6 text-left text-purple-300">
                          {auction.teamId === user?.id ? 
                            <span className="font-semibold text-green-400">{auction.teamName} (You)</span> : 
                            auction.teamName}
                        </td>
                        <td className="py-3 px-6 text-right text-electricBlue font-semibold">₹{auction.finalPrice?.toLocaleString()}</td>
                        <td className="py-3 px-6 text-center text-purple-300">{new Date(auction.timestamp).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default TeamBidding;