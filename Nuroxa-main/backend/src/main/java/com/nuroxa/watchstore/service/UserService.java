package com.nuroxa.watchstore.service;

import com.nuroxa.watchstore.model.Role;
import com.nuroxa.watchstore.model.User;
import com.nuroxa.watchstore.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.nio.charset.StandardCharsets;
import java.util.Optional;

/**
 * Service class encapsulating business logic for User operations (Registration & Login).
 */
@Service
public class UserService {

    private final UserRepository userRepository;

    @Autowired
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Registers a new user.
     *
     * @param name The name of the user.
     * @param email The email address (must be unique).
     * @param rawPassword The raw, unhashed password.
     * @param role The user role (ADMIN or CUSTOMER).
     * @return The registered User object.
     */
    public User registerUser(String name, String email, String rawPassword, Role role) {
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email address is already in use.");
        }

        String passwordHash = hashPassword(rawPassword);
        User user = new User(name, email, passwordHash, role);
        return userRepository.save(user);
    }

    /**
     * Authenticates a user.
     *
     * @param email The user's email address.
     * @param rawPassword The user's raw password.
     * @return Optional containing the authenticated User, or empty if validation fails.
     */
    public Optional<User> loginUser(String email, String rawPassword) {
        Optional<User> optionalUser = userRepository.findByEmail(email);
        if (optionalUser.isPresent()) {
            User user = optionalUser.get();
            String hashedInput = hashPassword(rawPassword);
            if (user.getPasswordHash().equals(hashedInput)) {
                return Optional.of(user);
            }
        }
        return Optional.empty();
    }

    /**
     * Retrieves a user by their ID.
     */
    public Optional<User> getUserById(String id) {
        return userRepository.findById(id);
    }

    /**
     * Utility method to hash raw passwords using SHA-256.
     */
    private String hashPassword(String password) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] encodedhash = digest.digest(password.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder(2 * encodedhash.length);
            for (byte b : encodedhash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Error hashing password: SHA-256 algorithm not found.", e);
        }
    }
}
