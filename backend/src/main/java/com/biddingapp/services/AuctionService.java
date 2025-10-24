package com.biddingapp.services;

import com.biddingapp.dto.AuctionDto;
import com.biddingapp.models.Auction;
import com.biddingapp.repositories.AuctionRepository;
import com.biddingapp.repositories.AuthRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class AuctionService {
    
    @Autowired
    private AuctionRepository auctionRepository;
    
    @Autowired
    private AuthRepository authRepository;
    
    @Transactional
    public Auction createAuction(AuctionDto auctionDto) {
        // Validate that player and team exist
        if (!authRepository.existsById(auctionDto.getPlayerId())) {
            throw new IllegalArgumentException("Player with ID " + auctionDto.getPlayerId() + " does not exist");
        }
        
        if (!authRepository.existsById(auctionDto.getTeamId())) {
            throw new IllegalArgumentException("Team with ID " + auctionDto.getTeamId() + " does not exist");
        }
        
        // Check if auction already exists for this player-team combination
        Optional<Auction> existingAuction = auctionRepository.findByPlayerIdAndTeamId(
            auctionDto.getPlayerId(), 
            auctionDto.getTeamId()
        );
        
        if (existingAuction.isPresent()) {
            throw new IllegalArgumentException("Auction already exists for player " + 
                auctionDto.getPlayerId() + " and team " + auctionDto.getTeamId());
        }
        
        Auction auction = new Auction();
        auction.setPlayerId(auctionDto.getPlayerId());
        auction.setTeamId(auctionDto.getTeamId());
        auction.setFinalPrice(auctionDto.getFinalPrice());
        
        return auctionRepository.save(auction);
    }
    
    public List<Auction> getAllAuctions() {
        return auctionRepository.findAllOrderByTimestampDesc();
    }
    
    public Optional<Auction> getAuctionById(Integer auctionId) {
        return auctionRepository.findById(auctionId);
    }
    
    public List<Auction> getAuctionsByPlayerId(Integer playerId) {
        return auctionRepository.findByPlayerIdOrderByTimestampDesc(playerId);
    }
    
    public List<Auction> getAuctionsByTeamId(Integer teamId) {
        return auctionRepository.findByTeamIdOrderByTimestampDesc(teamId);
    }
    
    public Optional<Auction> getTopBidForPlayer(Integer playerId) {
        return auctionRepository.findTopBidByPlayerId(playerId);
    }
    
    public List<Auction> getTopBidsForPlayer(Integer playerId) {
        return auctionRepository.findTopBidsByPlayerId(playerId);
    }
    
    public List<Auction> getAuctionsByPriceRange(BigDecimal minPrice, BigDecimal maxPrice) {
        return auctionRepository.findByFinalPriceBetween(minPrice, maxPrice);
    }
    
    public List<Auction> getAuctionsAbovePrice(BigDecimal price) {
        return auctionRepository.findByFinalPriceGreaterThan(price);
    }
    
    public List<Auction> getAuctionsAboveAveragePrice() {
        return auctionRepository.findAuctionsAboveAveragePrice();
    }
    
    public long getAuctionCountByPlayer(Integer playerId) {
        return auctionRepository.countByPlayerId(playerId);
    }
    
    public long getAuctionCountByTeam(Integer teamId) {
        return auctionRepository.countByTeamId(teamId);
    }
    
    @Transactional
    public Auction updateAuctionPrice(Integer auctionId, BigDecimal newPrice) {
        Optional<Auction> auctionOpt = auctionRepository.findById(auctionId);
        
        if (auctionOpt.isPresent()) {
            Auction auction = auctionOpt.get();
            auction.setFinalPrice(newPrice);
            return auctionRepository.save(auction);
        } else {
            throw new IllegalArgumentException("Auction with ID " + auctionId + " not found");
        }
    }
    
    @Transactional
    public void deleteAuction(Integer auctionId) {
        if (!auctionRepository.existsById(auctionId)) {
            throw new IllegalArgumentException("Auction with ID " + auctionId + " not found");
        }
        auctionRepository.deleteById(auctionId);
    }
} 