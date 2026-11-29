#!/bin/sh
set -e

if [ -z "$APP_FOLDER" ]; then
  echo "Set the APP_FOLDER environment variable to word, excel or powerpoint." >&2
  exit 1
fi

if [ ! -d "$APP_FOLDER" ]; then
  echo "No folder named $APP_FOLDER on this branch. Expected word, excel or powerpoint." >&2
  exit 1
fi

# The app folders hold only what differs per app, so the shared core goes in first.
mkdir -p dist
cp -R core/. dist/
cp -R "$APP_FOLDER"/. dist/
