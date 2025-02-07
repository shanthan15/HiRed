#!/bin/bash

# Run SonarQube Scanner
sonar-scanner \
  -Dsonar.projectKey="MERNApp" \
  -Dsonar.sources="hired,hired-server" \
  -Dsonar.exclusions="docker/**,scripts/**" \
  -Dsonar.host.url="${SONAR_HOST_URL}" \
  -Dsonar.login="${SONAR_TOKEN}"