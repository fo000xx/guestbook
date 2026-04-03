# Ultra-lightweight serving with Caddy
FROM caddy:2.8-alpine

WORKDIR /srv

# Copy the pre-built React files from your laptop
COPY build/client .

# Create the Caddyfile
# Using 'handle' instead of 'handle_path' preserves the /api prefix
RUN printf ":80 {\n\
    handle /api/* {\n\
        reverse_proxy backend:3000\n\
    }\n\
    handle {\n\
        file_server\n\
        try_files {path} /index.html\n\
    }\n\
}" > /etc/caddy/Caddyfile

EXPOSE 80
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile"]
