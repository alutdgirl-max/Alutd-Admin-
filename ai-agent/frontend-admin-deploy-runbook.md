# ALUTD Admin Frontend Deploy Runbook

Last verified: 2026-06-18

This project is the React/Vite admin frontend:

```sh
/mnt/d/Projects/alutd/applications/alutd-fronend-admin
```

The dev server is:

```sh
ubuntu@54.67.128.223
```

Use SSH with:

```sh
ssh -i /tmp/alutd-backend-aws.pem ubuntu@54.67.128.223
```

The user's Windows key path is:

```sh
D:\Projects\alutd\credentials\alutd-backend-aws.pem
```

In WSL, use the copied key at `/tmp/alutd-backend-aws.pem`.

## Server Setup

The frontend is deployed as a static Vite build. There is no separate frontend Node app running in production.

Live static build directory:

```sh
/home/ubuntu/applications/alutd-admin-dist
```

Nginx serves that directory through a Docker container. The relevant server files are:

```sh
/home/ubuntu/applications/ALUTD-DEV-DEPLOY/docker-compose.dev.yml
/home/ubuntu/applications/ALUTD-DEV-DEPLOY/nginx/admin-dev.conf
```

Important nginx mount from `docker-compose.dev.yml`:

```sh
/home/ubuntu/applications/alutd-admin-dist:/usr/share/nginx/admin-dist:ro
```

Important nginx root from `admin-dev.conf`:

```nginx
root /usr/share/nginx/admin-dist;
```

Public URL:

```sh
http://admin-dev.alutd.com/
```

Because nginx serves the static directory directly, after uploading a new `dist` folder, usually no container rebuild or restart is required.

## Environment Rule

For deployed builds, the frontend should call the backend through same-origin `/api` routes, not a hardcoded API host.

Expected production build env:

```sh
VITE_SERVER_URL=
```

This should produce a bundle containing:

```js
serverUrl:""
```

Do not deploy a build that contains these values:

```sh
api-dev.alutd.com
13.57.166.247
54.67.128.223
```

The raw IP is allowed in `.env.dev` or Vite local proxy settings for development, but it should not be baked into the production bundle.

## Build Command

Host `npm run build` can fail in this workspace with:

```text
WSL 1 is not supported. Please upgrade to WSL 2 or above.
Could not determine Node.js install directory
```

Use Docker instead. The project requires Node `>=22.12.0`. On 2026-06-18, `node:22` could not be pulled because Docker credentials were broken, but `node:24-alpine` already existed locally and worked.

Check local images if needed:

```sh
docker images --format '{{.Repository}}:{{.Tag}} {{.ID}} {{.CreatedSince}}'
```

Build with:

```sh
docker run --rm \
  -v /mnt/d/Projects/alutd/applications/alutd-fronend-admin:/app \
  -w /app \
  node:24-alpine \
  npm run build
```

Known harmless build warnings seen on 2026-06-18:

```text
src/redux/api/index.js
warning Expected "./tags-api" to come before "./attributes-api"

Some chunks are larger than 500 kB after minification.
```

These were warnings only. The build completed successfully.

## Verify Local Build Before Upload

Run these from the frontend project root:

```sh
grep -R -l "api-dev.alutd.com\|13.57.166.247\|54.67.128.223" dist || true
grep -R -o 'serverUrl:"[^"]*"' dist/assets/*.js | head -10
sed -n '1,80p' dist/index.html
find dist -maxdepth 2 -type f | wc -l
```

Expected:

```text
serverUrl:""
```

Expected `dist/index.html` should reference current hashed files like:

```html
<script type="module" crossorigin src="/assets/index-....js"></script>
<link rel="stylesheet" crossorigin href="/assets/index-....css">
```

## Upload Build

Always create a backup first:

```sh
ssh -i /tmp/alutd-backend-aws.pem ubuntu@54.67.128.223 \
  'cp -a /home/ubuntu/applications/alutd-admin-dist /home/ubuntu/applications/alutd-admin-dist-backup-YYYYMMDD-frontend-build'
```

Upload only the contents of `dist/`, not the `dist` folder itself:

```sh
rsync -az --delete \
  -e 'ssh -i /tmp/alutd-backend-aws.pem' \
  /mnt/d/Projects/alutd/applications/alutd-fronend-admin/dist/ \
  ubuntu@54.67.128.223:/home/ubuntu/applications/alutd-admin-dist/
```

Use `--delete` so old hashed assets are removed from the live static folder.

## Verify Server After Upload

Check public response:

```sh
curl -I --max-time 15 http://admin-dev.alutd.com/
curl -s --max-time 15 http://admin-dev.alutd.com/ | sed -n '1,30p'
```

Expected:

```text
HTTP/1.1 200 OK
```

Check server files:

```sh
ssh -i /tmp/alutd-backend-aws.pem ubuntu@54.67.128.223 \
  'cd /home/ubuntu/applications/alutd-admin-dist && sed -n "1,40p" index.html'
```

Check no host/IP was baked into the uploaded bundle:

```sh
ssh -i /tmp/alutd-backend-aws.pem ubuntu@54.67.128.223 \
  'cd /home/ubuntu/applications/alutd-admin-dist && grep -R -l api-dev.alutd.com . || true && grep -R -l 13.57.166.247 . || true && grep -R -l 54.67.128.223 . || true'
```

Check server URL config:

```sh
ssh -i /tmp/alutd-backend-aws.pem ubuntu@54.67.128.223 \
  "cd /home/ubuntu/applications/alutd-admin-dist && grep -R -o 'serverUrl:\"[^\"]*\"' assets/*.js | head -5"
```

Expected:

```text
serverUrl:""
```

## 2026-06-18 Deploy Notes

Existing deployed build was found at:

```sh
/home/ubuntu/applications/alutd-admin-dist
```

Backup created:

```sh
/home/ubuntu/applications/alutd-admin-dist-backup-20260618-frontend-build
```

New build was generated with:

```sh
docker run --rm -v /mnt/d/Projects/alutd/applications/alutd-fronend-admin:/app -w /app node:24-alpine npm run build
```

Uploaded with:

```sh
rsync -az --delete -e 'ssh -i /tmp/alutd-backend-aws.pem' /mnt/d/Projects/alutd/applications/alutd-fronend-admin/dist/ ubuntu@54.67.128.223:/home/ubuntu/applications/alutd-admin-dist/
```

Verification result:

```text
http://admin-dev.alutd.com/ returned 200 OK
deployed index.html references /assets/index-BJOl_VRo.js
deployed bundle contains serverUrl:""
no api-dev.alutd.com, 13.57.166.247, or 54.67.128.223 found in deployed dist
```

## Common Pitfalls

1. Do not build with `.env.dev` for production deployment unless explicitly requested.
2. Do not hardcode `api-dev.alutd.com` in production frontend builds; it can cause CORS problems.
3. Do not upload the `dist` directory itself into `alutd-admin-dist`; upload its contents.
4. Do not change nginx/docker architecture for a simple frontend deploy. The current setup is static files served by nginx.
5. If local `npm` fails because of WSL/Windows Node, use Docker Node.
6. If `node:22` pull fails due Docker credential problems, check for an existing local `node:24-alpine` image.
