# Use a slim Debian image that matches the Raspberry Pi OS
FROM debian:bookworm-slim

# Install the runtime library for the printer
RUN apt-get update && apt-get install -y \
    libusb-1.0-0 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy the binary you built locally into the container
# Note: We expect the binary to be in the same folder as this Dockerfile
COPY guestbook-server .

# Ensure the binary is executable
RUN chmod +x ./guestbook-server

# Create directory for printed images
RUN mkdir -p printed

EXPOSE 3000
CMD ["./guestbook-server"]
