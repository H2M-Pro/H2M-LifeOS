# Stage 1: Build the Spring Boot application
FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /app

COPY . .

# Retry Maven downloads if Maven Central temporarily rejects requests
RUN for attempt in 1 2 3 4 5; do \
    mvn -U -B clean package -DskipTests && exit 0; \
    echo "Maven build failed. Retrying in $((attempt * 20)) seconds..."; \
    sleep $((attempt * 20)); \
    done; \
    exit 1

# Stage 2: Run the application
FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 10000

CMD ["sh", "-c", "java -Dserver.port=${PORT:-10000} -jar app.jar"]
