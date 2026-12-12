import express from 'express';

const app = express();

const port = 3000;

const tests = [
    { id: 1, name: "Liver Function Test", category: "chemical pathology", sampleType: "serum", container: "plain tube", turnaroundHours: 6 },
    { id: 2, name: "Full Blood Count", category: "haematology", sampleType: "whole blood", container: "EDTA tube", turnaroundHours: 4 },
    { id: 3, name: "Fasting Blood Glucose", category: "chemical pathology", sampleType: "plasma", container: "fluoride oxalate tube", turnaroundHours: 2 },
    { id: 4, name: "Malaria Parasite Film", category: "parasitology", sampleType: "whole blood", container: "EDTA tube", turnaroundHours: 3 },
    { id: 5, name: "Urinalysis", category: "chemical pathology", sampleType: "urine", container: "sterile universal container", turnaroundHours: 2 },
    { id: 6, name: "Widal Test", category: "serology", sampleType: "serum", container: "plain tube", turnaroundHours: 24 },
    { id: 7, name: "Blood Culture", category: "microbiology", sampleType: "whole blood", container: "blood culture bottle", turnaroundHours: 72 },
  ];
  
let nextId = 8; 

function parseId(raw) {
  if (!/^[1-9]\d*$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : null;
}

function validateTest(body, excludeId) {
  const { name, category, sampleType, container, turnaroundHours } = body ?? {};
  const errors = [];

  const textFields = { name, category, sampleType, container };
  for (const [field, value] of Object.entries(textFields)) {
    if (typeof value !== 'string' || value.trim() === '') {
      errors.push(`${field} is required and must be a non-empty text value`);
    }
  }

  if (typeof turnaroundHours !== 'number' || Number.isNaN(turnaroundHours)) {
    errors.push('turnaroundHours is required and must be a number');
  } else if (turnaroundHours <= 0) {
    errors.push('turnaroundHours must be greater than 0');
  }

  if (typeof name === 'string' && name.trim() !== '') {
    const duplicate = tests.some(
      (t) =>
        t.id !== excludeId &&
        t.name.toLowerCase() === name.trim().toLowerCase()
    );
    if (duplicate) {
      errors.push(`a test named "${name.trim()}" already exists`);
    }
  }

  if (errors.length > 0) {
    return { errors, data: null };
  }

  return {
    errors,
    data: {
      name: name.trim(),
      category: category.trim().toLowerCase(),
      sampleType: sampleType.trim().toLowerCase(),
      container: container.trim(),
      turnaroundHours,
    },
  };
}
  
app.use(express.json());

app.get('/', (req, res) => {
    res.send('server is running');
});

app.get('/tests', (req, res) => {
    res.json(tests);
});

app.get('/tests/:id', (req, res) => {
  const testId = parseId(req.params.id);
  if (testId === null) {
    return res.status(400).json({
      error: 'id must be a positive whole number'
    });
  }

  const testFound = tests.find((test) => test.id === testId);
  if (!testFound) {
    return res.status(404).json({
      error: 'Test not found'
    });
  }

  res.json(testFound);
});

app.post('/tests', (req, res) => {
  const { errors, data } = validateTest(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const newTest = { id: nextId, ...data };
  tests.push(newTest);
  nextId++;

  res.status(201).json(newTest);
});

app.put('/tests/:id', (req, res) => {
  const testId = parseId(req.params.id);
  if (testId === null) {
    return res.status(400).json({ error: 'id must be a positive whole number' });
  }

  const index = tests.findIndex((test) => test.id === testId);
  if (index === -1) {
    return res.status(404).json({ error: 'Test not found' });
  }

  const { errors, data } = validateTest(req.body, testId);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  tests[index] = { id: testId, ...data };

  res.json(tests[index]);
});

app.listen(port, () => {
    console.log(`server running at localhost:${port}`)
});

