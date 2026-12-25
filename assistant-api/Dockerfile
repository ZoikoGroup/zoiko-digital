# Build from the repository root:  docker build -f assistant-api/Dockerfile -t zoiko-assistant-api .
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production

COPY assistant-api/package.json assistant-api/package-lock.json assistant-api/
RUN npm ci --omit=dev --prefix assistant-api && npm cache clean --force
COPY shared shared
COPY assistant-api/src assistant-api/src
COPY assistant-api/scripts assistant-api/scripts
COPY assistant-api/knowledge assistant-api/knowledge

# /data holds the encrypted database; /control holds controls.json. Mount both from the host.
RUN mkdir /data /control && chown node:node /data /control
ENV INTAKE_DATABASE=/data/intake.db ASSISTANT_CONTROL_FILE=/control/controls.json TRUST_PROXY=true
VOLUME ["/data", "/control"]
USER node
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=3s CMD ["node", "-e", "fetch('http://127.0.0.1:8787/healthz').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "assistant-api/src/server.ts"]
