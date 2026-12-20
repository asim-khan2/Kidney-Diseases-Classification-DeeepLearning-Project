# Base image (lightweight Python 3.10)
FROM python:3.10-slim

# Set working directory inside the container
WORKDIR /app

# Install system dependencies needed by OpenCV / image libs & TensorFlow
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Copy all project files (your .dockerignore will skip kidney/, .git/, etc.)
COPY . .

# Install Python dependencies AND your local package (via -e . in requirements.txt)
RUN pip install --no-cache-dir -r requirements.txt

# Expose the port Flask runs on
EXPOSE 8080

# Start the Flask app
CMD ["python", "app.py"]