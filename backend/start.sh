#!/bin/sh

echo "Running Prisma DB push..."
npx prisma db push

echo "Creating owner if not exists..."
node src/utils/createOwner.js

echo "Starting server..."
exec node src/app.js