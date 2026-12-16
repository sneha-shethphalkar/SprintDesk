package com.sprintdesk.service;

import com.sprintdesk.dto.Dtos.*;
import com.sprintdesk.entity.Role;
import com.sprintdesk.entity.Task;
import com.sprintdesk.entity.TaskStatus;
import com.sprintdesk.entity.Team;
import com.sprintdesk.entity.User;
import com.sprintdesk.repository.TaskRepository;
import com.sprintdesk.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TeamService {

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;

    public TeamResponse myTeam(User user) {
        Team team = requireTeam(user);
        int count = userRepository.findByTeamId(team.getId()).size();
        return TeamResponse.from(team, count);
    }

    public List<MemberSummary> members(User lead) {
        Team team = requireTeam(lead);
        List<Task> teamTasks = taskRepository.findByTeamIdOrderByCreatedAtDesc(team.getId());

        return userRepository.findByTeamId(team.getId()).stream()
                .filter(u -> u.getRole() == Role.EMPLOYEE)
                .map(u -> {
                    List<Task> mine = teamTasks.stream()
                            .filter(t -> t.getAssignee().getId().equals(u.getId()))
                            .toList();
                    long completed = mine.stream().filter(t -> t.getStatus() == TaskStatus.DONE).count();
                    int avg = (int) Math.round(mine.stream().mapToInt(Task::getProgress).average().orElse(0));
                    return new MemberSummary(u.getId(), u.getName(), u.getEmail(), mine.size(), completed, avg);
                })
                .toList();
    }

    @Transactional
    public UserResponse addMember(User lead, AddMemberRequest req) {
        Team team = requireTeam(lead);

        User employee = userRepository.findByEmail(req.email().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "No user found with that email"));

        if (employee.getRole() != Role.EMPLOYEE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only employee accounts can be added");
        }
        if (employee.getTeam() != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Employee already belongs to a team");
        }

        employee.setTeam(team);
        return UserResponse.from(employee);
    }

    private Team requireTeam(User user) {
        if (user.getTeam() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You are not part of a team yet");
        }
        return user.getTeam();
    }
}
