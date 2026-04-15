package com.nessgames.arcade.service;

import com.nessgames.arcade.dto.RewardDto;
import com.nessgames.arcade.model.DailyMission;
import com.nessgames.arcade.model.User;
import com.nessgames.arcade.repository.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MissionService {

    private final DailyMissionRepository missionRepository;
    private final GameScoreRepository gameScoreRepository;
    private final UserRepository userRepository;

    public List<RewardDto.MissionResponse> getTodaysMissions(Long userId) {
        LocalDate today = LocalDate.now();

        if (!missionRepository.existsByUserIdAndDate(userId, today)) {
            generateMissions(userId, today);
        }

        return missionRepository.findByUserIdAndDate(userId, today).stream()
                .map(m -> RewardDto.MissionResponse.builder()
                        .id(m.getId())
                        .missionType(m.getMissionType().name())
                        .description(m.getDescription())
                        .target(m.getTarget())
                        .progress(m.getProgress())
                        .completed(m.getCompleted())
                        .claimed(m.getClaimed())
                        .rewardCoins(m.getRewardCoins())
                        .build())
                .collect(Collectors.toList());
    }

    private void generateMissions(Long userId, LocalDate date) {
        missionRepository.save(DailyMission.builder()
                .userId(userId).missionType(DailyMission.MissionType.PLAY_GAMES)
                .description("Play 3 games today").target(3).rewardCoins(100).date(date).build());

        missionRepository.save(DailyMission.builder()
                .userId(userId).missionType(DailyMission.MissionType.EARN_SCORE)
                .description("Earn 100 total points today").target(100).rewardCoins(75).date(date).build());

        missionRepository.save(DailyMission.builder()
                .userId(userId).missionType(DailyMission.MissionType.WIN_GAMES)
                .description("Win 2 games today").target(2).rewardCoins(150).date(date).build());
    }

    @Transactional
    public void checkProgress(Long userId) {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();

        if (!missionRepository.existsByUserIdAndDate(userId, today)) {
            generateMissions(userId, today);
        }

        List<DailyMission> missions = missionRepository.findByUserIdAndDate(userId, today);
        User user = userRepository.findById(userId).orElseThrow();

        for (DailyMission mission : missions) {
            if (mission.getCompleted()) continue;

            int progress = 0;
            switch (mission.getMissionType()) {
                case PLAY_GAMES:
                    progress = (int) gameScoreRepository.countByUserIdSince(userId, startOfDay);
                    break;
                case EARN_SCORE:
                    Integer totalScore = gameScoreRepository.sumScoreByUserIdSince(userId, startOfDay);
                    progress = totalScore != null ? totalScore : 0;
                    break;
                case WIN_GAMES:
                    progress = (int) gameScoreRepository.countWinsByUserIdSince(userId, startOfDay);
                    break;
            }

            mission.setProgress(Math.min(progress, mission.getTarget()));

            if (progress >= mission.getTarget() && !mission.getCompleted()) {
                mission.setCompleted(true);
                mission.setClaimed(true);
                user.setCoins(user.getCoins() + mission.getRewardCoins());
            }
        }

        missionRepository.saveAll(missions);
        userRepository.save(user);
    }
}
