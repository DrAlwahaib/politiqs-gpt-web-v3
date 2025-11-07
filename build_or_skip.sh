#!/bin/bash
# Smart build script - skips build if dist/ exists (for checkpoint optimization)

if [ -d "dist" ]; then
  echo "✓ dist/ directory exists, skipping build (checkpoint optimization)"
  exit 0
else
  echo "Building application..."
  pnpm run build:force
fi
