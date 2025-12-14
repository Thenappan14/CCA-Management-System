import express from 'express';
import cors from 'cors';
import players from './routes/record.mjs';

const PORT = process.env.PORT || 5050;
const app = express();

app.use(cors());
app.use(express.json());

const corsOptions = {
    origin: ' http://localhost:5173',
    optionsSuccessStatus: 200,
}

app.use('/players', players);

// start the Express server
app.listen(PORT, () => {
    console.log(`server is running on port http://localhost:${PORT}`);
});