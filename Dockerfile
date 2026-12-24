# Builds the site and keeps only what it needs to run: .output brings its own packages.
FROM node:26-bookworm AS build
WORKDIR /app
# The version in package.json.
RUN npm install -g pnpm@12.1.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:26-bookworm-slim
WORKDIR /app
# Nothing here is ever installed again, and these come with packages of their own to keep up to date.
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
  /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack
COPY --from=build /app/.output ./.output
COPY deploy/start.sh ./
# The files of this build and of earlier ones, in a volume.
RUN mkdir kept && chown node:node kept
VOLUME /app/kept
USER node
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 KEPT_ASSETS=/app/kept
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/en').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["sh", "start.sh"]
