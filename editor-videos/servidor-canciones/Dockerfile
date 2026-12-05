FROM python:3.12-slim
# Node: el motor de JavaScript que yt-dlp necesita para YouTube (lo mismo que hace Viralipy con --js-runtimes node)
COPY --from=node:22-bookworm-slim /usr/local/bin/node /usr/local/bin/node
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/* \
 && pip install --no-cache-dir -U "yt-dlp[default]"
WORKDIR /app
COPY servidor.py .
USER nobody
CMD ["python", "servidor.py"]
