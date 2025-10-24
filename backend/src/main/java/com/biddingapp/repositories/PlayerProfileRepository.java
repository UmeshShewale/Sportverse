package com.biddingapp.repositories;

import com.biddingapp.models.PlayerProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PlayerProfileRepository extends JpaRepository<PlayerProfile, Integer> {
    Optional<PlayerProfile> findByPlayerId(Integer playerId);
    List<PlayerProfile> findByStatus(String status);
    void deleteByPlayerId(Integer playerId);
}