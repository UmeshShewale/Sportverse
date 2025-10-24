import React, { useState, useEffect } from 'react';
import { liveBiddingAPI } from '../../services/api';
import { toast } from 'react-toastify';
import NavbarPlayer from '../../components/NavbarPlayer';
import { FaTrophy, FaHistory, FaCalendar, FaMoneyBillWave, FaUsers, FaUser } from 'react-icons/fa';

const AuctionHistory = () => {
  const [auctionHistory, setAuctionHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAuctionHistory();
  }, []);

  const fetchAuctionHistory = async () => {
    try {
      setLoading(true);
      const response = await liveBiddingAPI.getAuctionHistory();
      if (response.status === 'SUCCESS') {
        setAuctionHistory(response.data || []);
      } else {
        setError(response.message || 'Failed to fetch auction history');
        toast.error(response.message || 'Failed to fetch auction history');
      }
    } catch (error) {
      console.error('Error fetching auction history:', error);
      setError('Failed to fetch auction history. Please try again.');
      toast.error('Failed to fetch auction history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <NavbarPlayer />
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
            <p className="text-purple-300">Loading auction history...</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <NavbarPlayer />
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
      <NavbarPlayer />
      <div className="min-h-screen bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bebas text-white mb-2">Auction History</h1>
            <p className="text-purple-300">Complete history of all completed auctions</p>
          </div>
          
          <div className="bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bebas text-white flex items-center">
                <FaHistory className="mr-3 text-purple-400" />
                All Auction Records
              </h2>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-purple-300">
                  <FaTrophy className="text-yellow-400" />
                  <span>{auctionHistory.length} Auctions</span>
                </div>
              </div>
            </div>
            
            {auctionHistory.length === 0 ? (
              <div className="text-center py-12">
                <FaHistory className="text-6xl text-purple-400 mx-auto mb-4" />
                <p className="text-purple-300 mb-2">No auction history available</p>
                <p className="text-purple-400 text-sm">Start auctions to see history here</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-purple-600/30">
                      <th className="py-3 px-6 text-left text-purple-300 font-semibold">
                        <div className="flex items-center">
                          <FaUser className="mr-2" />
                          Player
                        </div>
                      </th>
                      <th className="py-3 px-6 text-left text-purple-300 font-semibold">Role</th>
                      <th className="py-3 px-6 text-left text-purple-300 font-semibold">
                        <div className="flex items-center">
                          <FaUsers className="mr-2" />
                          Team
                        </div>
                      </th>
                      <th className="py-3 px-6 text-center text-purple-300 font-semibold">
                        <div className="flex items-center justify-center">
                          <FaCalendar className="mr-2" />
                          Date & Time
                        </div>
                      </th>
                      <th className="py-3 px-6 text-right text-purple-300 font-semibold">
                        <div className="flex items-center justify-end">
                          <FaMoneyBillWave className="mr-2" />
                          Final Price
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {auctionHistory.map((auction, index) => (
                      <tr key={index} className="border-b border-purple-600/20 hover:bg-purple-600/10">
                        <td className="py-3 px-6 text-left text-white font-semibold">
                          {auction.playerName}
                        </td>
                        <td className="py-3 px-6 text-left text-purple-300">
                          {auction.sportRole}
                        </td>
                        <td className="py-3 px-6 text-left text-purple-300">
                          {auction.teamName}
                        </td>
                        <td className="py-3 px-6 text-center text-purple-300">
                          {new Date(auction.timestamp).toLocaleString()}
                        </td>
                        <td className="py-3 px-6 text-right text-electricBlue font-semibold">
                          ₹{auction.finalPrice?.toLocaleString()}
                        </td>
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

export default AuctionHistory;