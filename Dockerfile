# Base image (lightweight Python 3.10)
FROM python:3.10-slim

# Set working directory inside the container
WORKDIR /app

# Install system dependencies needed by OpenCV / image libs & TensorFlow
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first (for better Docker caching)
COPY requirements.txt .

# Install Python dependencies without cache to keep image smaller
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the project files (your .dockerignore will skip kidney/, .git/, etc.)
COPY . .

# Install your local src/cnnClassifier package so imports work cleanly
RUN pip install --no-cache-dir -e .

# Expose the port Flask runs on
EXPOSE 8080

# Start the Flask app 
CMD ["python", "app.py"]