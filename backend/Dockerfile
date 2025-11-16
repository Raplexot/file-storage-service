# Use Node 20 LTS
FROM node:20-alpine

WORKDIR /usr/src/app

COPY package.json yarn.lock ./

RUN yarn install --frozen-lockfile

# Install PostgreSQL client for waiting/migrations
RUN apk add --no-cache postgresql-client bash

COPY . .

RUN yarn build

EXPOSE 4000

CMD ["sh", "./docker-entrypoint.sh"]