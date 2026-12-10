import express from 'express';

const app = express();

const port = 3000;

app.get('/', (req, res) => {
    res.send('server is running');
});

app.get('/tests', (req, res) => {
    res.json(tests);
});

app.get('/tests/:id', (req, res) => {
    const testId = parseInt(req.params.id);
    const testFound = tests.find(test => test.id === testId);
    if (!testFound) {
        return res.status(404).json({
            error: 'Test not found'
        });
    }
    res.json(testFound);
})

app.listen(port, () => {
    console.log(`server running at localhost:${port}`)
})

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