import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import {connectdb} from "./config/db.js";
import { admin } from "./controllers/admin.js";
import userRoutes from "./routes/userRoutes.js";
dotenv.config();
connectdb();
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "http://localhost:5175",
      "http://localhost:5176",
      "http://localhost:5177",
      "http://localhost:5178",
      "http://localhost:5179",
      "http://localhost:5180",
      "http://localhost:3000"
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
  })
);
admin();

const port = process.env.PORT || 4000;

app.use("/", userRoutes);

app.listen(port, () => {
  console.log(`App is running in the port ${port}`);
});
