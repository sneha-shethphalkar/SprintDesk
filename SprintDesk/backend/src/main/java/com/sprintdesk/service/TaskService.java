package com.sprintdesk.service;

import com.sprintdesk.dto.Dtos.*;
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
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    @Transactional
    public TaskResponse create(User lead, TaskRequest req) {
        Team team = requireTeam(lead);

        User assignee = userRepository.findById(req.assigneeId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignee not found"));

        if (assignee.getTeam() == null || !assignee.getTeam().getId().equals(team.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Assignee is not a member of your team");
        }

        Task task = new Task();
        task.setTitle(req.title());
        task.setDescription(req.description());
        task.setDueDate(req.dueDate());
        task.setAssignee(assignee);
        task.setCreatedBy(lead);
        task.setTeam(team);
        task.setStatus(TaskStatus.TODO);
        task.setProgress(0);

        return TaskResponse.from(taskRepository.save(task));
    }

    public List<TaskResponse> teamTasks(User lead) {
        Team team = requireTeam(lead);
        return taskRepository.findByTeamIdOrderByCreatedAtDesc(team.getId())
                .stream().map(TaskResponse::from).toList();
    }

    public List<TaskResponse> myTasks(User user) {
        return taskRepository.findByAssigneeIdOrderByDueDateAsc(user.getId())
                .stream().map(TaskResponse::from).toList();
    }

    @Transactional
    public TaskResponse updateProgress(User user, Long taskId, ProgressRequest req) {
        Task task = findTask(taskId);

        if (!task.getAssignee().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only update your own tasks");
        }

        task.setStatus(req.status());
        task.setProgress(req.status() == TaskStatus.DONE ? 100 : req.progress());
        return TaskResponse.from(task);
    }

    @Transactional
    public void delete(User lead, Long taskId) {
        Team team = requireTeam(lead);
        Task task = findTask(taskId);

        if (!task.getTeam().getId().equals(team.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This task belongs to another team");
        }
        taskRepository.delete(task);
    }

    private Task findTask(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
    }

    private Team requireTeam(User user) {
        if (user.getTeam() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You are not part of a team yet");
        }
        return user.getTeam();
    }
}
