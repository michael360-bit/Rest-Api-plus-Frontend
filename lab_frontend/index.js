import express from 'express';

import axios from 'axios';

import { handleError, renderError } from './utils/error.js';

axios.defaults.timeout = 5000;

const app = express();

const port = 4000;

const API_URL = process.env.API_URL;

const CATEGORIES = ['chemical pathology', 'haematology', 'microbiology', 'parasitology', 'serology'];

app.set('view engine', 'ejs');

app.use(express.static('public'));

app.use(express.urlencoded({ extended: true }));
  
  app.get('/', (req, res) => {
    res.redirect('/tests');
  });
  
  app.get('/tests', async (req, res) => {
    try {
      const asText = (value) => (typeof value === 'string' ? value.trim() : '');
      const category = asText(req.query.category);
      const q = asText(req.query.q);
      const sort = asText(req.query.sort);
  
      // Only send filters that have a value
      const params = {};
      if (category) params.category = category;
      if (q) params.q = q;
      if (sort) params.sort = sort;
  
      const { data: tests } = await axios.get(`${API_URL}/tests`, { params });
  
      res.render('tests/index', {
        title: 'All tests',
        tests,
        deleted: req.query.deleted === '1',
        categories: CATEGORIES,
        filters: { category, q, sort },
        filtered: Boolean(category || q || sort),
      });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.get('/tests/new', (req, res) => {
    res.render('tests/new', {
      title: 'Add test',
      errors: [],
      values: {},
    });
  });

app.get('/tests/:id', async (req, res) => {
  try {
    const { data: test } = await axios.get(`${API_URL}/tests/${req.params.id}`);
    res.render('tests/show', { title: test.name, test, saved: req.query.saved === '1' });
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/tests', async (req, res) => {
    try {
      const { name, category, sampleType, container, turnaroundHours } = req.body;
  
      // Build the payload by hand. Form values are strings, so convert the hours.
      const payload = {
        name,
        category,
        sampleType,
        container,
        turnaroundHours: Number(turnaroundHours),
      };
  
      const { data: created } = await axios.post(`${API_URL}/tests`, payload);
  
      // Post/Redirect/Get: refreshing the next page won't resubmit the form
      res.redirect(`/tests/${created.id}`);
    } catch (err) {
      // The API rejected the data: show the form again so the user can fix it
      const body = err.response?.data;
      if (err.response?.status === 400 && (body?.errors || body?.error)) {
        const errors = body.errors ?? [body.error];
        return res.status(400).render('tests/new', {
          title: 'Add test',
          errors,
          values: req.body,
        });
      }
  
      // Anything else (API down, 500, a bug) uses the shared error pages
      handleError(res, err);
    }
});
  
// Show the edit form, pre-filled from the API
app.get('/tests/:id/edit', async (req, res) => {
  try {
    const { data: test } = await axios.get(`${API_URL}/tests/${req.params.id}`);
    res.render('tests/edit', {
      title: `Edit ${test.name}`,
      testId: req.params.id,
      errors: [],
      values: test,
    });
  } catch (err) {
    handleError(res, err);
  }
});

// Save the edit: the browser sends POST, this server sends PUT to the API
app.post('/tests/:id/edit', async (req, res) => {
  const { id } = req.params;
  try {
    const { name, category, sampleType, container, turnaroundHours } = req.body;

    const payload = {
      name,
      category,
      sampleType,
      container,
      turnaroundHours: Number(turnaroundHours),
    };

    await axios.put(`${API_URL}/tests/${id}`, payload);
    res.redirect(`/tests/${id}?saved=1`);
  } catch (err) {
    const body = err.response?.data;
    if (err.response?.status === 400 && (body?.errors || body?.error)) {
      return res.status(400).render('tests/edit', {
        title: 'Edit test',
        testId: id,
        errors: body.errors ?? [body.error],
        values: req.body,
      });
    }
    handleError(res, err);
  }
});

// Delete: the browser sends POST, this server sends DELETE to the API
app.post('/tests/:id/delete', async (req, res) => {
  try {
    await axios.delete(`${API_URL}/tests/${req.params.id}`);
    res.redirect('/tests?deleted=1');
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