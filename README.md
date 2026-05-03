# TaskFlow DevOps Pipeline

TaskFlow API is a backend REST API microservice for a Jenkins DevOps pipeline demonstration.

## Features

- Node.js and Express REST API
- CRUD endpoints for tasks
- Validation and error handling
- Jest and Supertest tests
- SonarQube code quality analysis
- Snyk dependency and container image scanning
- Docker image build artefact
- Staging and production deployment with Docker Compose
- Health check and Prometheus metrics endpoints
- Jenkins pipeline with Build, Test, Code Quality, Security, Deploy, Release, and Monitoring stages

## Main Endpoints

- `GET /health`
- `GET /metrics`
- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

## Local Setup

```bash
npm install
npm run build
npm test
npm start
```

Open:

```text
http://localhost:3000/health
```

## Docker Setup

```bash
docker build -t taskflow-api:local .
docker compose -f docker-compose.staging.yml up -d
```

Open:

```text
http://localhost:3001/health
```

## Jenkins Setup Summary

1. Push this project to GitHub.
2. Install Jenkins plugins: Git, Pipeline, JUnit, Credentials Binding, SonarQube Scanner for Jenkins.
3. Install Node.js, Docker Desktop, Git, Snyk CLI, and SonarQube Scanner.
4. Run SonarQube locally or on a server.
5. Add SonarQube token in Jenkins with ID `sonarqube-token`.
6. Add Snyk token in Jenkins with ID `snyk-api-token`.
7. Create a Jenkins Pipeline job and use the `Jenkinsfile` from this repository.

## SonarQube

The Code Quality stage uses SonarQube:

```groovy
withSonarQubeEnv('Local SonarQube') {
    bat 'sonar-scanner -Dsonar.projectVersion=%BUILD_VERSION%'
}
```

The SonarQube server in Jenkins must be named exactly:

```text
Local SonarQube
```

## Snyk

The Security stage uses Snyk to scan dependencies and the Docker image:

```bash
snyk test --severity-threshold=high
snyk container test taskflow-api:<build-version> --severity-threshold=high
```

The Jenkins credential ID must be exactly:

```text
snyk-api-token
```
