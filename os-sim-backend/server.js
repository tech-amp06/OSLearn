const express = require('express');
const cors = require('cors');
const processRoutes = require('./routes/processRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', processRoutes);

const PORT = 3001;
app.listen(PORT, () => console.log(`OS Simulator Backend running on port ${PORT}`));