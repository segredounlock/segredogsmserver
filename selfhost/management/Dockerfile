FROM docker:27-cli AS dockercli
FROM node:22-bookworm-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends bash ca-certificates curl jq openssl postgresql-client rsync tar gzip \
    && rm -rf /var/lib/apt/lists/*
COPY --from=dockercli /usr/local/bin/docker /usr/local/bin/docker
RUN curl -fsSL https://github.com/docker/compose/releases/download/v2.32.4/docker-compose-linux-x86_64 \
    -o /usr/local/lib/docker/cli-plugins/docker-compose --create-dirs \
    && chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
WORKDIR /app
COPY selfhost/management/*.mjs /app/
EXPOSE 3000
USER root
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD node -e "fetch('http://127.0.0.1:3000/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"
CMD ["node", "/app/server.mjs"]
