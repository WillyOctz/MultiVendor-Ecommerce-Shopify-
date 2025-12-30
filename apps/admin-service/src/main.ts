import express from "express";
import cookieParser from "cookie-parser";
import errorHandlerMiddleware from "../../../packages/handler/error-handler-middleware";
import router from "./routes/admin-route";

const app = express();
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send({ message: "Welcome to admin-service!" });
});

// routes
app.use("/api", router);

app.use(errorHandlerMiddleware);

const port = process.env.PORT || 6005;
const server = app.listen(port, () => {
  console.log(`Listening at http://localhost:${port}/api`);
});
server.on("error", console.error);
