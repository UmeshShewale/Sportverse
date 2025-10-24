package com.biddingapp.repositories;

import com.biddingapp.models.TeamProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TeamProfileRepository extends JpaRepository<TeamProfile, Integer> {
    Optional<TeamProfile> findByTeamId(Integer teamId);
    void deleteByTeamId(Integer teamId);
}