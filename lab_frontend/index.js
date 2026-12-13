import express from 'express';

import axios from 'axios';

const app = express();

const port = 4000;

app.set('view engine', 'ejs');

app.get('/', (req, res) => {
    res.send('activated');
});

app.listen(port, () => {
    console.log(`server running at localhost:${port}.`);
})