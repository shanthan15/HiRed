import nodemailer from "nodemailer";
import config from "./config.js";

const transporter = nodemailer.createTransport({
    service: config.SERVICE,
    auth: {
        user: config.EMAIL,
        pass: config.PASSWORD
    }
});

export default transporter;
