package com.nuroxa.watchstore.controller;

import com.nuroxa.watchstore.command.AddToCartCommand;
import com.nuroxa.watchstore.command.AddToWishlistCommand;
import com.nuroxa.watchstore.command.RemoveFromWishlistCommand;
import com.nuroxa.watchstore.command.Command;
import com.nuroxa.watchstore.command.CommandInvoker;
import com.nuroxa.watchstore.model.Watch;
import com.nuroxa.watchstore.model.WishlistItem;
import com.nuroxa.watchstore.repository.WishlistRepository;
import com.nuroxa.watchstore.service.WatchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Controller exposing endpoints for Command Pattern triggers.
 */
@RestController
@RequestMapping("/api/commands")
@CrossOrigin(origins = "*")
public class CommandController {

    private final WishlistRepository wishlistRepository;
    private final WatchService watchService;
    private final CommandInvoker commandInvoker;

    @Autowired
    public CommandController(WishlistRepository wishlistRepository, WatchService watchService, CommandInvoker commandInvoker) {
        this.wishlistRepository = wishlistRepository;
        this.watchService = watchService;
        this.commandInvoker = commandInvoker;
    }

    /**
     * Endpoint to execute a command dynamically based on request payload.
     */
    @PostMapping("/execute")
    public ResponseEntity<?> executeCommand(@RequestBody Map<String, Object> payload) {
        try {
            String commandName = (String) payload.get("command");
            String userId = (String) payload.get("userId");
            String watchId = (String) payload.get("watchId");

            if (userId == null || userId.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "User must be logged in to execute commands."));
            }

            Command command;
            if ("AddToWishlist".equalsIgnoreCase(commandName)) {
                if (watchId == null) {
                    return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Watch ID is required."));
                }
                command = new AddToWishlistCommand(wishlistRepository, userId, watchId);
            } else if ("RemoveFromWishlist".equalsIgnoreCase(commandName)) {
                if (watchId == null) {
                    return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Watch ID is required."));
                }
                command = new RemoveFromWishlistCommand(wishlistRepository, userId, watchId);
            } else if ("AddToCart".equalsIgnoreCase(commandName)) {
                if (watchId == null) {
                    return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Watch ID is required."));
                }
                Integer quantity = (Integer) payload.getOrDefault("quantity", 1);
                command = new AddToCartCommand(userId, watchId, quantity);
            } else {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Unsupported command execution type."));
            }

            commandInvoker.executeCommand(userId, command);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Command '" + command.getName() + "' executed successfully.");
            response.put("result", command.getResult());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Command execution failed.", "error", e.getMessage()));
        }
    }

    /**
     * Endpoint to undo the last command executed by a user.
     */
    @PostMapping("/undo")
    public ResponseEntity<?> undoCommand(@RequestBody Map<String, String> payload) {
        try {
            String userId = payload.get("userId");
            if (userId == null || userId.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "User ID is required for undoing."));
            }

            boolean undone = commandInvoker.undoLastCommand(userId);
            if (undone) {
                return ResponseEntity.ok(Map.of("success", true, "message", "Last command undone successfully!"));
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("success", false, "message", "No commands in history to undo."));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Undo action failed."));
        }
    }

    /**
     * Retrieve the user's current wishlist with populated watch details.
     */
    @GetMapping("/wishlist/{userId}")
    public ResponseEntity<?> getWishlist(@PathVariable String userId) {
        try {
            List<WishlistItem> items = wishlistRepository.findByUserId(userId);
            List<Watch> watches = items.stream()
                    .map(item -> watchService.getWatchById(item.getWatchId()))
                    .filter(Optional::isPresent)
                    .map(Optional::get)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(Map.of("success", true, "wishlist", watches));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Failed to retrieve wishlist."));
        }
    }
}
