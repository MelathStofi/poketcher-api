# Poketcher API

A NestJS-based backend application that works with a MySQL database and provides authentication and Pokémon management, like catching and releasing.

## Features

- REST API built with NestJS and TypeScript
- MySQL database connection using TypeORM
- JWT-based authentication
- Pokémon and user modules
- Swagger documentation support
- CORS support

## Requirements

- Node.js
- npm
- MySQL database

## Installation

`npm install`

## Environment Variables

Create a `.env` file in the root of the project to run the application.

### `.env` example

```
PORT=3100

DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=stofi
DB_DATABASE=poketcher

JWT_SECRET=super_secret_jwt_key
JWT_EXPIRES=36000

CORS_ORIGIN=http://localhost:3000
```

## Running in development
```
npm run start:dev
```

## Running in production

```
npm run build npm run start:prod
```

## API documentation

If Swagger is enabled in the application, the API documentation will be available on the running server.

Example:

``http://localhost:3100/swagger``
```
text src/ auth/ 
# authentication-related files entity/ 
# TypeORM entities pokemon/ 
# Pokémon features user/ 
# user management app.module.ts main.ts
```
## Notes

- The project uses a database connection, so the MySQL server must be running.
- Do not commit the `.env` file to version control.
- It is recommended to use a long and hard-to-guess value for `JWT_SECRET`.

## License

UNLICENSED
