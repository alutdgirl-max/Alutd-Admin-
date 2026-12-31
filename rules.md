1. Prefer Docker or a disposable container for frontend operations when the host shell, WSL, mounted filesystem, Windows toolchain, or local Node/npm setup is unstable.

2. Use containerized commands for install, build, and verification when host execution fails.
   Examples:
   `docker run --rm -v <project>:/app -w /app node:24-alpine sh -lc "npm ci && npm run build"`
   `docker run --rm -v <project>:/app -w /app node:24-alpine sh -lc "npm run dev"`

3. Keep environment-based API configuration in Vite env files.
   Prefer:
   `.env.local` for localhost development
   `.env.dev` for shared dev/staging API targets

4. For deployable frontend builds, upload the contents of the build output folder, not the folder itself.
   For this Vite app, the default build output is `dist/`.
