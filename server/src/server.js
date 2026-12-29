import 'dotenv/config';
import { createDatabase } from './config/db.js';
import { createApp } from './app.js';

const port = Number(process.env.PORT) || 3000;
const database = createDatabase();
const app = createApp(database);

app.listen(port, () => {
  console.log(`GST invoice server listening on port ${port}`);
});
