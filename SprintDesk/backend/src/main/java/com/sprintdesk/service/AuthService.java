package com.sprintdesk.service;

import com.sprintdesk.dto.Dtos.*;
import com.sprintdesk.entity.Role;
import com.sprintdesk.entity.Team;
import com.sprintdesk.entity.User;
import com.sprintdesk.repository.TeamRepository;
import com.sprintdesk.repository.UserRepository;
import com.sprintdesk.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }

        User user = new User();
        user.setName(req.name());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setRole(req.role());
        user = userRepository.save(user);

        if (req.role() == Role.TEAM_LEAD) {
            if (req.teamName() == null || req.teamName().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Team name is required for team leads");
            }
            Team team = new Team();
            team.setName(req.teamName());
            team.setLeader(user);
            team = teamRepository.save(team);
            user.setTeam(team);
        }

        return new AuthResponse(jwtService.generateToken(user), UserResponse.from(user));
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.email().toLowerCase())
                .filter(u -> passwordEncoder.matches(req.password(), u.getPassword()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        return new AuthResponse(jwtService.generateToken(user), UserResponse.from(user));
    }
}
