#!/bin/bash

# Run SonarQube Scanner
sonar-scanner \
  -Dsonar.organization="${SONAR_ORGANIZATION}" \
  -Dsonar.projectKey="${SONAR_PROJECTKEY}" \
  -Dsonar.sources="hired,hired-server" \
  -Dsonar.exclusions="docker/**,scripts/**" \
  -Dsonar.host.url="${SONAR_HOST_URL}" \
  -Dsonar.login="${SONAR_TOKEN}"

sonar-scanner \
  -Dsonar.organization="${SONAR_ORGANIZATION}" \
  -Dsonar.projectKey="${SONAR_PROJECTKEY}" \
  -Dsonar.sources="hired,hired-server" \
  -Dsonar.host.url="${SONAR_HOST_URL}"