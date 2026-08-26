import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import path from 'node:path';

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'dd-vtt-server' });
});

app.use(express.static(path.resolve('dist-client')));

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
