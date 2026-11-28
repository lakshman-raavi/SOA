# Stage 1: Build stage
FROM eclipse-temurin:25-jdk-noble AS builder
COPY --from=maven:3.9-eclipse-temurin-21 /usr/share/maven /usr/share/maven
ENV MAVEN_HOME=/usr/share/maven
ENV PATH=$MAVEN_HOME/bin:$PATH

WORKDIR /workspace

# Copy backend multi-module project
COPY . .

# Build module JAR
RUN --mount=type=cache,target=/root/.m2 mvn clean package -DskipTests -pl submission-service -am

# Stage 2: Runtime stage
FROM eclipse-temurin:25-jre-noble
WORKDIR /app

# Install curl for healthcheck and create non-root user
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/* \
    && groupadd -r appgroup && useradd -r -g appgroup appuser

COPY --from=builder /workspace/submission-service/target/submission-service-1.0.0-SNAPSHOT.jar app.jar

USER appuser
EXPOSE 8083

ENTRYPOINT ["java", "-jar", "app.jar"]
