package com.example.calculator.service;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Period;
import java.time.ZoneId;
import java.util.Date;

@Service
public class CalcService {

    // ---------- Basic arithmetic ----------
    public double evaluateBasic(String expression) {
        // We'll implement a simple evaluator using JavaScript-like eval? 
        // For security, we use a custom parser or use ScriptEngine (but that's risky).
        // Better: use a safe math parser library like exp4j, but for simplicity we'll use 
        // a basic evaluator with BigDecimal? Actually we can use Spring's ExpressionParser 
        // but that's overkill. We'll implement a simple recursive descent parser 
        // or use Java's ScriptEngine with strict sandbox. 
        // For a demo, we'll use a minimal safe evaluator (only + - * /).
        // We'll create a small parser.
        return evaluateSafe(expression);
    }

    private double evaluateSafe(String expr) {
        // Remove whitespace
        expr = expr.replaceAll("\\s+", "");
        // Replace display symbols with Java symbols
        expr = expr.replace('×', '*').replace('÷', '/').replace('−', '-');
        // We'll use a simple recursive descent or use the built-in JavaScript engine 
        // in a sandboxed way. For security, we'll only allow numbers and operators.
        // This is a simplified version; for production, use a proper library.
        try {
            // Using ScriptEngine (Nashorn is deprecated, but we can use GraalVM JavaScript)
            // Better to use a library. For brevity, we'll use the built-in JavaScript engine
            // but with a strict security manager (not in scope). 
            // For demo, we'll just use a simple stack-based evaluator for + - * /.
            return new Object() {
                int pos = -1, ch;
                String str;

                double parse(String s) {
                    str = s;
                    pos = -1;
                    nextChar();
                    double x = parseExpression();
                    if (pos < str.length()) throw new RuntimeException("Unexpected: " + (char) ch);
                    return x;
                }

                void nextChar() {
                    ch = (++pos < str.length()) ? str.charAt(pos) : -1;
                }

                boolean eat(int charToEat) {
                    while (ch == ' ') nextChar();
                    if (ch == charToEat) {
                        nextChar();
                        return true;
                    }
                    return false;
                }

                double parseExpression() {
                    double x = parseTerm();
                    while (true) {
                        if (eat('+')) x += parseTerm();
                        else if (eat('-')) x -= parseTerm();
                        else return x;
                    }
                }

                double parseTerm() {
                    double x = parseFactor();
                    while (true) {
                        if (eat('*')) x *= parseFactor();
                        else if (eat('/')) x /= parseFactor();
                        else return x;
                    }
                }

                double parseFactor() {
                    if (eat('+')) return parseFactor();
                    if (eat('-')) return -parseFactor();

                    double x = 0;
                    int startPos = pos;
                    if (eat('(')) {
                        x = parseExpression();
                        eat(')');
                    } else if ((ch >= '0' && ch <= '9') || ch == '.') {
                        while ((ch >= '0' && ch <= '9') || ch == '.' || ch == 'e' || ch == 'E' || (ch == '-' && (str.charAt(pos-1) == 'e' || str.charAt(pos-1) == 'E')) || (ch == '+' && (str.charAt(pos-1) == 'e' || str.charAt(pos-1) == 'E'))) {
                            nextChar();
                        }
                        x = Double.parseDouble(str.substring(startPos, pos));
                    } else {
                        throw new RuntimeException("Unexpected: " + (char) ch);
                    }
                    return x;
                }
            }.parse(expr);
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid expression");
        }
    }

    // ---------- Scientific functions ----------
    public double applyScientific(String function, double operand) {
        return switch (function) {
            case "sin" -> Math.sin(Math.toRadians(operand));
            case "cos" -> Math.cos(Math.toRadians(operand));
            case "tan" -> Math.tan(Math.toRadians(operand));
            case "log" -> Math.log10(operand);
            case "ln" -> Math.log(operand);
            case "√" -> Math.sqrt(operand);
            case "x²" -> Math.pow(operand, 2);
            case "x³" -> Math.pow(operand, 3);
            case "1/x" -> 1.0 / operand;
            case "eˣ" -> Math.exp(operand);
            case "10ˣ" -> Math.pow(10, operand);
            case "x!" -> {
                if (operand < 0 || operand != Math.floor(operand))
                    throw new IllegalArgumentException("Factorial requires non-negative integer");
                int n = (int) operand;
                long fact = 1;
                for (int i = 2; i <= n; i++) fact *= i;
                yield fact;
            }
            default -> throw new IllegalArgumentException("Unknown function: " + function);
        };
    }

    // ---------- Age calculation ----------
    public AgeResult calculateAge(LocalDate birth, LocalDate current) {
        if (birth.isAfter(current)) {
            throw new IllegalArgumentException("Birth date must be before current date");
        }
        Period period = Period.between(birth, current);
        long totalDays = java.time.temporal.ChronoUnit.DAYS.between(birth, current);
        return new AgeResult(period.getYears(), period.getMonths(), period.getDays(), totalDays);
    }

    // DTO for age result
    public record AgeResult(int years, int months, int days, long totalDays) {}
}
