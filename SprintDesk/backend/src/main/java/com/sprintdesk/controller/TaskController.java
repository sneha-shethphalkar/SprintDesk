package com.sprintdesk.controller;

import com.sprintdesk.dto.Dtos.*;
import com.sprintdesk.entity.User;
import com.sprintdesk.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @PostMapping
    @PreAuthorize("hasRole('TEAM_LEAD')")
    @ResponseStatus(HttpStatus.CREATED)
    public TaskResponse create(@AuthenticationPrincipal User lead, @Valid @RequestBody TaskRequest req) {
        return taskService.create(lead, req);
    }

    @GetMapping("/team")
    @PreAuthorize("hasRole('TEAM_LEAD')")
    public List<TaskResponse> teamTasks(@AuthenticationPrincipal User lead) {
        return taskService.teamTasks(lead);
    }

    @GetMapping("/mine")
    public List<TaskResponse> myTasks(@AuthenticationPrincipal User user) {
        return taskService.myTasks(user);
    }

    @PatchMapping("/{id}/progress")
    public TaskResponse updateProgress(@AuthenticationPrincipal User user,
                                       @PathVariable Long id,
                                       @Valid @RequestBody ProgressRequest req) {
        return taskService.updateProgress(user, id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('TEAM_LEAD')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal User lead, @PathVariable Long id) {
        taskService.delete(lead, id);
    }
}
