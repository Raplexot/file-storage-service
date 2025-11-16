#!/bin/sh
set -e

echo "Waiting for Postgres..."
until PGPASSWORD=$DB_PASSWORD psql -h "$DB_HOST" -U "$DB_USERNAME" -d "$DB_NAME" -c '\q'; do
  sleep 2
done

echo "Postgres is up - running migrations..."
node ./node_modules/typeorm/cli.js migration:run -d ./dist/data-source.js

echo "Starting backend..."
yarn start:dev