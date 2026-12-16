package com.sprintdesk.dto;

import com.sprintdesk.entity.Role;
import com.sprintdesk.entity.Task;
import com.sprintdesk.entity.TaskStatus;
import com.sprintdesk.entity.Team;
import com.sprintdesk.entity.User;
import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class Dtos {

    public record RegisterRequest(
            @NotBlank String name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 100) String password,
            @NotNull Role role,
            String teamName) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password) {}

    public record UserResponse(Long id, String name, String email, Role role, Long teamId, String teamName) {
        public static UserResponse from(User u) {
            Team t = u.getTeam();
            return new UserResponse(u.getId(), u.getName(), u.getEmail(), u.getRole(),
                    t == null ? null : t.getId(),
                    t == null ? null : t.getName());
        }
    }

    public record AuthResponse(String token, UserResponse user) {}

    public record TeamResponse(Long id, String name, String leaderName, int memberCount) {
        public static TeamResponse from(Team t, int memberCount) {
            return new TeamResponse(t.getId(), t.getName(),
                    t.getLeader() == null ? "" : t.getLeader().getName(), memberCount);
        }
    }

    public record AddMemberRequest(@NotBlank @Email String email) {}

    public record MemberSummary(Long id, String name, String email,
                                long totalTasks, long completedTasks, int averageProgress) {}

    public record TaskRequest(
            @NotBlank String title,
            String description,
            @NotNull Long assigneeId,
            LocalDate dueDate) {}

    public record ProgressRequest(
            @NotNull TaskStatus status,
            @Min(0) @Max(100) int progress) {}

    public record TaskResponse(
            Long id, String title, String description, TaskStatus status, int progress,
            LocalDate dueDate, Long assigneeId, String assigneeName,
            Long createdById, String createdByName, LocalDateTime createdAt) {

        public static TaskResponse from(Task t) {
            return new TaskResponse(
                    t.getId(), t.getTitle(), t.getDescription(), t.getStatus(), t.getProgress(),
                    t.getDueDate(),
                    t.getAssignee().getId(), t.getAssignee().getName(),
                    t.getCreatedBy().getId(), t.getCreatedBy().getName(),
                    t.getCreatedAt());
        }
    }
}
