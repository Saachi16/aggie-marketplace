const express = require('express'); const cors = require('cors'); const bodyParser = require('body-parser'); require('dotenv').config();

const app = express();

//Fix CORS: must come before bodyParser app.use(cors({ origin: 'https://scaling-guide-7v4x77x4q47r2xv4g-5173.app.github.dev', credentials: true, })); app.use(bodyParser.json());

const port = process.env.PORT || 4000; app.listen(port, () => { console.log('Server listening on http://localhost:${port}'); });