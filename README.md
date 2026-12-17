# Lab Test Directory

A small REST API for medical laboratory tests, with a separate Express and EJS website that uses it. Built to practise Node.js, Express, EJS, Git and working with APIs.

## Tech

- Node.js and Express (API and website)
- EJS templates and Bootstrap (website)
- axios (website calls the API)

## Run it

1. Install dependencies in each folder:

   ```
   cd "lab api"
   npm install
   cd ../lab_frontend
   npm install
   ```

2. Copy `.env.example` to `.env` and check that `API_URL` matches the API's port.
3. Start the API (port 3000), then the website (port 4000), in two terminals:

   ```
   node app.js
   node --env-file=../.env index.js
   ```

4. Open `http://localhost:4000`.

## API endpoints

| Method | Path | Purpose | Main status codes |
|---|---|---|---|
| GET | `/tests` | List tests. Optional `category`, `sampleType`, `q`, `sort` | 200, 400 (bad sort) |
| GET | `/tests/:id` | One test | 200, 400, 404 |
| POST | `/tests` | Create a test | 201, 400 |
| PUT | `/tests/:id` | Replace a test | 200, 400, 404 |
| DELETE | `/tests/:id` | Delete a test | 204, 400, 404 |

Example body for POST and PUT:

```json
{
  "name": "Full Blood Count",
  "category": "haematology",
  "sampleType": "whole blood",
  "container": "EDTA tube",
  "turnaroundHours": 4
}
```

## Notes

- Data is stored in memory, so it resets to the seed tests when the API restarts.
- Ideas for later: a database, authentication, pagination.