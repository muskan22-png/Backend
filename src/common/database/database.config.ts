import * as dotenv from "dotenv";
import { Dialect } from "sequelize/types";
import { IDatabaseConfig } from "./dbConfig.interfaces";

dotenv.config();
console.log("DB_USER", process.env.DB_USER);
console.log("DB_PASS", process.env.DB_PASS);
console.log("DB_NAME_DEVELOPMENT", process.env.DB_NAME_DEVELOPMENT);
console.log("DB_HOST", process.env.DB_HOST);
console.log("DB_PORT", process.env.DB_PORT);
console.log("DB_DIALECT", process.env.DB_DIALECT);
export const databaseConfig: IDatabaseConfig = {
  dev: {
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME_DEVELOPMENT,
    host: process.env.DB_HOST,
    port: +process.env.DB_PORT,
    dialect: process.env.DB_DIALECT as Dialect,
    logging: false,
  },
  stage: {
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME_TEST,
    host: process.env.DB_HOST,
    port: +process.env.DB_PORT,
    dialect: process.env.DB_DIALECT as Dialect,
  },
  prod: {
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME_TEST,
    host: process.env.DB_HOST,
    port: +process.env.DB_PORT,
    dialect: process.env.DB_DIALECT as Dialect,
  },
};
