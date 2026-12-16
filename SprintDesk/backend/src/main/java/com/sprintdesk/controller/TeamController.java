package com.sprintdesk.controller;

import com.sprintdesk.dto.Dtos.*;
import com.sprintdesk.entity.User;
import com.sprintdesk.service.TeamService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teams")
@RequiredArgsConstructor
public class TeamController {

    private final TeamService teamService;

    @GetMapping("/mine")
    public TeamResponse mine(@AuthenticationPrincipal User user) {
        return teamService.myTeam(user);
    }

    @GetMapping("/members")
    @PreAuthorize("hasRole('TEAM_LEAD')")
    public List<MemberSummary> members(@AuthenticationPrincipal User lead) {
        return teamService.members(lead);
    }

    @PostMapping("/members")
    @PreAuthorize("hasRole('TEAM_LEAD')")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse addMember(@AuthenticationPrincipal User lead,
                                  @Valid @RequestBody AddMemberRequest req) {
        return teamService.addMember(lead, req);
    }
}
