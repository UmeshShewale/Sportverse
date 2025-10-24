package com.biddingapp.repositories;

import com.biddingapp.models.Auction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface AuctionRepository extends JpaRepository<Auction, Integer> {
    
    // Find auctions by player ID
    List<Auction> findByPlayerId(Integer playerId);
    
    // Find auctions by team ID
    List<Auction> findByTeamId(Integer teamId);
    
    // Find auctions by player ID and team ID
    Optional<Auction> findByPlayerIdAndTeamId(Integer playerId, Integer teamId);
    
    // Find auctions with final price greater than a certain amount
    List<Auction> findByFinalPriceGreaterThan(BigDecimal price);
    
    // Find auctions with final price between two amounts
    List<Auction> findByFinalPriceBetween(BigDecimal minPrice, BigDecimal maxPrice);
    
    // Find the highest bid for a specific player
    @Query("SELECT a FROM Auction a WHERE a.playerId = :playerId ORDER BY a.finalPrice DESC")
    List<Auction> findTopBidsByPlayerId(@Param("playerId") Integer playerId);
    
    // Find the highest bid for a specific player (limit to 1)
    @Query("SELECT a FROM Auction a WHERE a.playerId = :playerId ORDER BY a.finalPrice DESC")
    Optional<Auction> findTopBidByPlayerId(@Param("playerId") Integer playerId);
    
    // Find all auctions ordered by timestamp (most recent first)
    @Query("SELECT a FROM Auction a ORDER BY a.timestamp DESC")
    List<Auction> findAllOrderByTimestampDesc();
    
    // Find auctions by team ID ordered by timestamp
    List<Auction> findByTeamIdOrderByTimestampDesc(Integer teamId);
    
    // Find auctions by player ID ordered by timestamp
    List<Auction> findByPlayerIdOrderByTimestampDesc(Integer playerId);
    
    // Count auctions by player ID
    long countByPlayerId(Integer playerId);
    
    // Count auctions by team ID
    long countByTeamId(Integer teamId);
    
    // Find auctions with final price greater than average
    @Query("SELECT a FROM Auction a WHERE a.finalPrice > (SELECT AVG(a2.finalPrice) FROM Auction a2)")
    List<Auction> findAuctionsAboveAveragePrice();
} 