import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

// Configuration object to abstract environment variables
const config = {
    FRONT_END_API_URL: process.env.REACT_APP_FRONT_END_API_URL,
    DBURL: process.env.DBURL,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    PASSWORD: process.env.PASSWORD,
    BACK_END_API_URL: process.env.REACT_APP_BACK_END_API_URL,
    PORT: process.env.BACK_PORT,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    REACT_APP_PROXYCURL_URL: process.env.REACT_APP_PROXYCURL_URL,
    REACT_APP_PROXYCURL_TOKEN: process.env.REACT_APP_PROXYCURL_TOKEN,
    EMAIL: process.env.EMAIL,
    SECRET_KEY: process.env.SECRET_KEY,
    SERVICE: process.env.SERVICE
};
  
export default config;