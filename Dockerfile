# Builds the Spring Boot backend. The repo root is the context because the API serves files from data/.
FROM maven:3-eclipse-temurin-21 AS build
WORKDIR /src
COPY backend/pom.xml .
RUN mvn -q -B dependency:go-offline
COPY backend/src src
RUN mvn -q -B -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /src/target/backend-*.jar app.jar
COPY data/substation_screening_ranking_verified.csv data/line_screening_ranking.csv \
     data/substations_risk.geojson data/lines_risk.geojson data/
ENV APP_IMPORT_SUBSTATIONS_CSV=data/substation_screening_ranking_verified.csv \
    APP_IMPORT_LINES_CSV=data/line_screening_ranking.csv \
    APP_MAP_SUBSTATIONS_GEOJSON=data/substations_risk.geojson \
    APP_MAP_LINES_GEOJSON=data/lines_risk.geojson \
    SPRING_JPA_HIBERNATE_DDL_AUTO=update
CMD ["sh", "-c", "exec java -XX:MaxRAMPercentage=75 -jar app.jar --server.port=${PORT:-8080}"]
