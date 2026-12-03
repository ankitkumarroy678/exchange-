import express from "express";
import cors from "cors";
import router from "./src/route/auth.route";
import dotenv from "dotenv";
import cookieParse from "cookie-parser";

const app = express();
const PORT = 4000;
app.use(cors({ origin: "http://localhost:3000", credentials: true }));

dotenv.config();

app.use(express.json());
app.use(cookieParse());

app.get("/health", async (req, res) => {
  res.status(200).json({
    message: "Serve is health",
  });
});
app.use("/api/auth/", router);

app.listen(PORT, async () => {
  console.log("Server is running in " + PORT);
});
