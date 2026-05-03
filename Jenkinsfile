pipeline {
    agent any

    environment {
        APP_NAME = 'taskflow-api'
        BUILD_VERSION = "1.0.${BUILD_NUMBER}"
        STAGING_URL = 'http://localhost:3001/health'
        PROD_URL = 'http://localhost:3002/health'
    }

    triggers {
        pollSCM('H/5 * * * *')
    }

    options {
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '10'))
        disableConcurrentBuilds()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build') {
            steps {
                bat 'npm ci'
                bat 'npm run build'
                bat 'docker build -t %APP_NAME%:%BUILD_VERSION% .'
                bat 'if not exist artifacts mkdir artifacts'
                bat 'docker save %APP_NAME%:%BUILD_VERSION% -o artifacts\\%APP_NAME%-%BUILD_VERSION%.tar'
            }
            post {
                success {
                    archiveArtifacts artifacts: 'artifacts/*.tar', fingerprint: true
                }
            }
        }

        stage('Test') {
            steps {
                bat 'npm test'
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: 'junit.xml'
                    archiveArtifacts artifacts: 'coverage/**/*', allowEmptyArchive: true
                }
            }
        }

        stage('Code Quality - SonarQube') {
            steps {
                withSonarQubeEnv('Local SonarQube') {
                    bat 'sonar-scanner -Dsonar.projectVersion=%BUILD_VERSION%'
                }
            }
        }

        stage('Quality Gate') {
            steps {
                timeout(time: 3, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Security - Snyk') {
            steps {
                withCredentials([string(credentialsId: 'snyk-api-token', variable: 'SNYK_TOKEN')]) {
                    bat 'if not exist artifacts mkdir artifacts'
                    bat 'snyk test --severity-threshold=high --json-file-output=artifacts\\snyk-dependencies.json || exit /b 0'
                    bat 'snyk container test %APP_NAME%:%BUILD_VERSION% --severity-threshold=high --json-file-output=artifacts\\snyk-container.json || exit /b 0'
                }
            }
            post {
                always {
                    archiveArtifacts artifacts: 'artifacts/snyk-*.json, SECURITY_REVIEW.md', allowEmptyArchive: true
                }
            }
        }

        stage('Deploy') {
            steps {
                bat 'set BUILD_VERSION=%BUILD_VERSION% && docker compose -f docker-compose.staging.yml up -d'
                bat 'set MONITOR_URL=%STAGING_URL% && node monitoring/alert-check.js'
            }
        }

        stage('Release') {
            steps {
                bat 'docker tag %APP_NAME%:%BUILD_VERSION% %APP_NAME%:production'
                bat 'set BUILD_VERSION=%BUILD_VERSION% && docker compose -f docker-compose.prod.yml up -d'
                bat 'echo Released %APP_NAME% version %BUILD_VERSION% to production > artifacts\\release-%BUILD_VERSION%.txt'
            }
            post {
                success {
                    archiveArtifacts artifacts: 'artifacts/release-*.txt', fingerprint: true
                }
            }
        }

        stage('Monitoring') {
            steps {
                bat 'set MONITOR_URL=%PROD_URL% && node monitoring/alert-check.js'
                bat 'curl -f http://localhost:3002/metrics'
            }
        }
    }

    post {
        success {
            echo "Pipeline completed successfully. Build version: ${BUILD_VERSION}"
        }
        failure {
            echo 'Pipeline failed. Review the failed stage logs and fix the issue before release.'
        }
        always {
            echo 'Pipeline finished.'
        }
    }
}
