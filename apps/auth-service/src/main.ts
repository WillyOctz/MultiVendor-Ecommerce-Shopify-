import express from 'express';
import cors from "cors";
import errorHandlerMiddleware from '../../../packages/handler/error-handler-middleware';
import cookieParser from 'cookie-parser';
import router from './routes/authRouter';
import swaggerUi from 'swagger-ui-express';
import path from 'path';
import fs from 'fs';

const swaggerDocument = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'assets', 'swagger-output.json'), 'utf8')
)
const app = express();
const port = process.env.PORT || 6001;
app.use(cors({
  origin: ['http://localhost:3000', `http://localhost:${port}`,'http://localhost:3001'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(express.json({ limit: "100mb" }));
app.use(cookieParser());

app.get('/', (req, res) => {
    res.send({ 'message': 'Hello API'});
});

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument))
app.get("/docs-json", (req, res) => {
    res.json(swaggerDocument);
})

// Routes
app.use('/api', router);

// Error handler middleware must have 4 arguments: (err, req, res, next)
app.use(errorHandlerMiddleware);


const server = app.listen(port, () => {
    console.log(`Auth service is running at http://localhost:${port}/api`);
    console.log(`Swagger UI is available at http://localhost:${port}/docs`)
})

server.on("error", (err) => {
    console.log("Server Error: ", err);
})
