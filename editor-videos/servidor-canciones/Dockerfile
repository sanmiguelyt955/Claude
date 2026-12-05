FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/* \
 && pip install --no-cache-dir -U yt-dlp
WORKDIR /app
COPY servidor.py .
USER nobody
CMD ["python", "servidor.py"]
