# ---------- Build stage ----------
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

# Copy pom.xml first so Docker can cache dependency downloads
COPY pom.xml .
RUN mvn -B dependency:go-offline

# Copy source and build the jar
COPY src ./src
RUN mvn -B clean package -DskipTests

# ---------- Run stage ----------
FROM eclipse-temurin:17-jre
WORKDIR /app

COPY --from=build /app/target/calculator-app-1.0.0.jar app.jar

# Render sets $PORT at runtime; app.properties reads it via ${PORT:8080}
EXPOSE 8080

# -Xmx keeps the JVM heap inside Render's free 512MB instance
ENTRYPOINT ["java", "-Xmx400m", "-jar", "app.jar"]
