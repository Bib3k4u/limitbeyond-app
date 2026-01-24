package com.backend.limitbeyond.user.service;

import com.backend.limitbeyond.user.dto.*;
import com.backend.limitbeyond.user.entity.User;
import com.backend.limitbeyond.user.repository.UserRepository;
import com.backend.limitbeyond.user.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder,
            JwtTokenProvider jwtTokenProvider, AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public UserResponseDTO signup(SignupRequestDTO signupRequest) {
        // Check if user already exists
        if (userRepository.findByEmail(signupRequest.getEmail()).isPresent()) {
            throw new RuntimeException("User with email " + signupRequest.getEmail() + " already exists");
        }

        // Create new user
        User user = new User();
        user.setEmail(signupRequest.getEmail());
        user.setPassword(passwordEncoder.encode(signupRequest.getPassword()));
        user.setCreatedDate(LocalDateTime.now());
        user.setUpdatedDate(LocalDateTime.now());

        User savedUser = userRepository.save(user);
        return convertToDTO(savedUser);
    }

    public LoginResponseDTO login(LoginRequestDTO loginRequest) {
        // Authenticate user
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getEmail(),
                        loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        // Generate JWT token
        String token = jwtTokenProvider.generateToken(loginRequest.getEmail());

        // Get user details
        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        UserResponseDTO userDTO = convertToDTO(user);
        return new LoginResponseDTO(token, userDTO);
    }

    public UserResponseDTO getCurrentUser() {
        String email = getEmailFromSecurityContext();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return convertToDTO(user);
    }

    @Transactional
    public UserResponseDTO updateProfile(UpdateProfileRequestDTO updateRequest) {
        try {
            System.out.println("updateProfile called with: username=" + updateRequest.getUsername() +
                    ", contact=" + updateRequest.getContact() +
                    ", weight=" + updateRequest.getWeight() +
                    ", height=" + updateRequest.getHeight());

            String email = getEmailFromSecurityContext();
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            // Update fields if provided
            if (updateRequest.getUsername() != null && !updateRequest.getUsername().trim().isEmpty()) {
                String newUsername = updateRequest.getUsername().trim();
                user.setUsername(newUsername);
            } else if (updateRequest.getUsername() != null) {
                // If empty string is explicitly sent, clear the username
                user.setUsername(null);
            }

            if (updateRequest.getContact() != null && !updateRequest.getContact().trim().isEmpty()) {
                user.setContact(updateRequest.getContact().trim());
            } else if (updateRequest.getContact() != null) {
                user.setContact(null);
            }

            if (updateRequest.getWeight() != null) {
                user.setWeight(updateRequest.getWeight());
            }

            if (updateRequest.getHeight() != null) {
                user.setHeight(updateRequest.getHeight());
            }

            user.setUpdatedDate(LocalDateTime.now());
            User updatedUser = userRepository.save(user);
            System.out.println("Profile updated successfully for user: " + email);
            return convertToDTO(updatedUser);
        } catch (Exception e) {
            System.err.println("Error in updateProfile: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to update profile: " + e.getMessage());
        }
    }

    @Transactional
    public void changePassword(ChangePasswordRequestDTO changePasswordRequest) {
        String email = getEmailFromSecurityContext();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Verify current password
        if (!passwordEncoder.matches(changePasswordRequest.getCurrentPassword(), user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        // Update password
        user.setPassword(passwordEncoder.encode(changePasswordRequest.getNewPassword()));
        user.setUpdatedDate(LocalDateTime.now());
        userRepository.save(user);
    }

    private UserResponseDTO convertToDTO(User user) {
        UserResponseDTO dto = new UserResponseDTO();
        dto.setUserId(user.getUserId());
        dto.setEmail(user.getEmail());
        dto.setUsername(user.getUsername());
        dto.setContact(user.getContact());
        dto.setWeight(user.getWeight());
        dto.setHeight(user.getHeight());
        dto.setCreatedDate(user.getCreatedDate());
        dto.setUpdatedDate(user.getUpdatedDate());
        return dto;
    }

    private String getEmailFromSecurityContext() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null) {
                throw new RuntimeException("No authentication found in security context");
            }

            Object principal = authentication.getPrincipal();
            if (principal == null) {
                throw new RuntimeException("Principal is null");
            }

            if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
                String email = ((org.springframework.security.core.userdetails.UserDetails) principal).getUsername();
                if (email == null || email.trim().isEmpty()) {
                    throw new RuntimeException("Email extracted from UserDetails is empty");
                }
                return email;
            } else {
                String email = principal.toString();
                if (email == null || email.trim().isEmpty()) {
                    throw new RuntimeException("Email extracted from principal toString is empty");
                }
                return email;
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to extract email from security context: " + e.getMessage(), e);
        }
    }
}
