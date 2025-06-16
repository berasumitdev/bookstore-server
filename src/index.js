import express from 'express';
import 'dotenv/config';
import authRoutes from './routes/authRoutes.js';
import bookRoutes from './routes/bookRoutes.js';
import cors from 'cors'
import { connectDb } from './lib/db.js';
import job from './lib/corn.js';
const app = express();
const PORT=process.env.PORT||3000;
connectDb();

job.start();
app.use(express.json())
app.use(cors());

app.use("/api/auth",authRoutes);
app.use('/api/books',bookRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).send("Server is healthy");
});

app.listen(PORT,()=>{
    console.log(`Server is running on port http://localhost:${PORT}`);
})
