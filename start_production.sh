#!/bin/bash
echo ">>> STARTING PRODUCTION SERVER <<<"
echo "--> Applying database migrations..."
pnpm db:push
echo "--> Starting production server..."
pnpm start
