# Calculator Web Application

## Overview

This project implements a **full‑stack calculator** with three main components:
- **Basic Calculator** – simple arithmetic operations.
- **Scientific Calculator** – extended functions (sin, cos, π, e, etc.) with safe expression evaluation using **mathjs**.
- **Age Calculator** – calculates the exact age (years, months, days, total days) based on a birth date and an optional current date.

The **frontend** is a vanilla HTML/CSS/JavaScript single‑page application served from the Spring Boot static resources. The **backend** is a Java Spring Boot service exposing REST endpoints for basic calculations, scientific evaluations, and age computation.

## Features

- Secure expression evaluation (no `new Function` usage).
- Input validation on the backend with proper error handling.
- Loading indicators for all API calls.
- Responsive, modern UI with glass‑morphism style and micro‑animations.
- CORS configuration for local development.
- Global exception handling and validation feedback.

## Prerequisites

- **Java 17** (or higher) with Maven installed.
- **Node.js** (optional, only if you want to run a separate dev server).
- **Git** for version control.

## Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "cal app"
   ```

2. **Build and run the backend**
   ```bash
   ./mvnw spring-boot:run   # on Windows use: mvnw.cmd spring-boot:run
   ```
   The API will be available at `http://localhost:8080/api`.

3. **Open the frontend**
   - The static files are served automatically by Spring Boot. Open
     `http://localhost:8080/` in your browser.
   - Alternatively, open `src/main/resources/static/index.html` directly for quick UI testing.

## Project Structure

```
cal app/
├─ src/main/java/com/example/calculator/          # Java source
│   ├─ controller/          # REST controllers
│   ├─ config/              # CORS configuration
│   └─ exception/           # Global exception handling
├─ src/main/resources/static/                    # Frontend assets
│   ├─ index.html          # Main page
│   ├─ style.css           # Styles (glassmorphism, dark mode)
│   └─ script.js           # Calculator logic
├─ pom.xml                 # Maven build file
└─ README.md               # This documentation
```

## Development

- **Frontend** – Edit `style.css` and `script.js`. The UI uses vanilla CSS for full control. No frameworks are required.
- **Backend** – Extend `CalcController` or add new services. Remember to annotate request bodies with `@Valid` for automatic validation.
- **Testing** – Use `./mvnw test` to run unit tests (if added).

## Security Considerations

- The expression evaluator now relies on **mathjs** (loaded via CDN) which safely parses mathematical expressions without executing arbitrary JavaScript.
- Input validation is enforced on the server side using JSR‑380 annotations.
- CORS is limited to `http://localhost:3000` and `http://localhost:8080` during development.

## License

This project is licensed under the MIT License.
