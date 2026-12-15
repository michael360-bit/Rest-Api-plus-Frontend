import express from 'express';

import axios from 'axios';

import { handleError, renderError } from './utils/error.js';

axios.defaults.timeout = 5000;

const app = express();

const port = 4000;

const API_URL = process.env.API_URL;

app.set('view engine', 'ejs');

app.use(express.static('public'));
  
  app.get('/', (req, res) => {
    res.redirect('/tests');
  });
  
  app.get('/tests', async (req, res) => {
    try {
      const { data: tests } = await axios.get(`${API_URL}/tests`);
      res.render('tests/index', { title: 'All tests', tests });
    } catch (err) {
      handleError(res, err);
    }
  });

  // NOTE for Step 6: register '/tests/new' ABOVE this route,
// or Express will treat "new" as an id.
app.get('/tests/:id', async (req, res) => {
  try {
    const { data: test } = await axios.get(`${API_URL}/tests/${req.params.id}`);
    res.render('tests/show', { title: test.name, test });
  } catch (err) {
    handleError(res, err);
  }
});

  app.use((req, res) => {
    renderError(res, 404, 'That page does not exist.');
  });
  
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    handleError(res, err);
  });

app.listen(port, () => {
    console.log(`server running at localhost:${port}.`);
})