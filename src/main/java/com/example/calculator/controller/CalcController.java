package com.example.calculator.controller;

import com.example.calculator.service.CalcService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/calc")
public class CalcController {

    private final CalcService calcService;

    public CalcController(CalcService calcService) {
        this.calcService = calcService;
    }

    // Endpoint for basic arithmetic
    @PostMapping("/basic")
    public ResponseEntity<Double> basic(@Valid @RequestBody BasicRequest request) {
        try {
            double result = calcService.evaluateBasic(request.expression());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Endpoint for scientific functions
    @PostMapping("/scientific")
    public ResponseEntity<Double> scientific(@RequestBody ScientificRequest request) {
        try {
            double result = calcService.applyScientific(request.function(), request.operand());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Endpoint for age calculation
    @GetMapping("/age")
    public ResponseEntity<CalcService.AgeResult> age(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate birth,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate current) {
        try {
            LocalDate now = (current == null) ? LocalDate.now() : current;
            CalcService.AgeResult result = calcService.calculateAge(birth, now);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}

// Request DTOs (can be inner records)
record BasicRequest(@NotBlank String expression) {}

record ScientificRequest(@NotBlank String function, double operand) {}
