package com.skillconnect.auth.service;

import com.skillconnect.auth.dto.AuthResponse;
import com.skillconnect.auth.dto.LoginRequest;
import com.skillconnect.auth.dto.RegisterRequest;
import com.skillconnect.auth.exception.DuplicateEmailException;
import com.skillconnect.auth.exception.InvalidCredentialsException;
import com.skillconnect.auth.exception.WrongLoginPortalException;
import com.skillconnect.auth.model.Role;
import com.skillconnect.auth.model.User;
import com.skillconnect.auth.repository.UserRepository;
import com.skillconnect.auth.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateEmailException("An account with this email already exists");
        }
        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(Role.STUDENT); // public registration always creates a STUDENT
        user = userRepository.save(user);
        return toResponse(user);
    }

    /** Student login: administrators must use the admin login instead. */
    public AuthResponse login(LoginRequest request) {
        User user = authenticate(request);
        if (user.getRole() == Role.ADMIN) {
            throw new WrongLoginPortalException("Administrators must use the admin login page");
        }
        return toResponse(user);
    }

    /** Admin login: only ADMIN accounts succeed. Others get the same generic error as a wrong password. */
    public AuthResponse adminLogin(LoginRequest request) {
        User user = authenticate(request);
        if (user.getRole() != Role.ADMIN) {
            throw new InvalidCredentialsException("Invalid email or password");
        }
        return toResponse(user);
    }

    private User authenticate(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        return userRepository.findByEmail(email)
                .filter(u -> passwordEncoder.matches(request.password(), u.getPassword()))
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));
    }

    private AuthResponse toResponse(User user) {
        return new AuthResponse(jwtService.generateToken(user), user.getId(),
                user.getName(), user.getEmail(), user.getRole().name());
    }
}
