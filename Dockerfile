# syntax=docker/dockerfile:1

FROM registry.gitlab.com/imacab-team-group/infra/base-images/node:24@sha256:92729aa1630c50c2b799b0d2094586de41be9407664a5348aab935e1eab6124b AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM registry.gitlab.com/imacab-team-group/infra/base-images/node:24@sha256:92729aa1630c50c2b799b0d2094586de41be9407664a5348aab935e1eab6124b AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* vars are inlined into the client bundle at build time.
ARG NEXT_PUBLIC_CONTEXT_SETTINGS_KEY
ARG NEXT_PUBLIC_OPENWEATHER_API_KEY
ARG NEXT_PUBLIC_PASSWORD
ARG NEXT_PUBLIC_USER_ID
ENV NEXT_PUBLIC_CONTEXT_SETTINGS_KEY=$NEXT_PUBLIC_CONTEXT_SETTINGS_KEY \
    NEXT_PUBLIC_OPENWEATHER_API_KEY=$NEXT_PUBLIC_OPENWEATHER_API_KEY \
    NEXT_PUBLIC_PASSWORD=$NEXT_PUBLIC_PASSWORD \
    NEXT_PUBLIC_USER_ID=$NEXT_PUBLIC_USER_ID

# Only needed so prisma.config.ts / adapter init don't fail on a missing url; the real
# DATABASE_URL is injected at runtime via the k8s Secret and is never baked into the image.
ENV DATABASE_URL="sqlserver://localhost:1433;database=build;user=build;password=build;encrypt=true;trustServerCertificate=true"
ENV NEXT_TELEMETRY_DISABLED=1

RUN npx prisma generate
RUN npm run build

# distroless: no shell, no package manager, far fewer OS-level CVEs than -alpine.
# Ships a built-in "nonroot" user (uid 65532), matching runAsNonRoot in the k8s manifests.
# Node 24 is the current LTS (24.x, LTS since Oct 2025); kept in sync with the builder stage above.
FROM gcr.io/distroless/nodejs24-debian12 AS runner
WORKDIR /app
# LOG_FORMAT=json: logs as pino JSON lines on stdout, read by Loki (docs/telemetrie.md).
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    LOG_FORMAT=json \
    PORT=3000 \
    HOSTNAME=0.0.0.0

COPY --from=builder --chown=nonroot:nonroot /app/public ./public
COPY --from=builder --chown=nonroot:nonroot /app/.next/standalone ./
COPY --from=builder --chown=nonroot:nonroot /app/.next/static ./.next/static

USER nonroot
EXPOSE 3000

CMD ["server.js"]
