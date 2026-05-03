# Security Review and Mitigation

## Security Tool Used

The Security stage uses Snyk to scan both the Node.js dependencies and the Docker image.

The pipeline runs:

```bash
snyk test --severity-threshold=high
snyk container test taskflow-api:<build-version> --severity-threshold=high
```

## Dependency Scan

Snyk checks the project dependencies listed in `package.json` and `package-lock.json`.

If vulnerabilities are found, they are reviewed based on severity.

| Severity | Action |
|---|---|
| Critical | Fix immediately before deployment |
| High | Fix or justify before deployment |
| Medium | Review and document |
| Low | Monitor and fix in a future update |

## Container Scan

Snyk also scans the Docker image created during the Build stage.

The Dockerfile uses:

```dockerfile
FROM node:20-alpine
```

This keeps the image smaller and reduces unnecessary packages.

## Mitigation Actions

The following actions were used to reduce security risk:

1. Used `npm ci` for clean and repeatable dependency installation.
2. Used `npm ci --omit=dev` in the Dockerfile so development dependencies are not included in production.
3. Used `helmet` to add basic security headers to the Express app.
4. Used Snyk dependency scanning to detect vulnerable packages.
5. Used Snyk container scanning to check the Docker image.
6. Used a high severity threshold to focus on serious issues before release.
7. Archived Snyk scan results in Jenkins for evidence and review.

## Result Interpretation

If Snyk reports no high or critical vulnerabilities, the application is considered acceptable for release.

If Snyk reports high or critical vulnerabilities, the issue should be handled in one of these ways:

- update the affected package,
- replace the vulnerable package,
- change the Docker base image,
- document the issue if it is a false positive,
- document the issue if it is not exploitable in this project context.

## Example Review Statement

During the pipeline run, Snyk was used to scan both the application dependencies and the Docker image. No unresolved high or critical vulnerabilities were accepted without review. Any serious issue would be fixed by updating the affected dependency or base image before release. If an issue was not directly exploitable, it would be documented with a justification and mitigation plan.
