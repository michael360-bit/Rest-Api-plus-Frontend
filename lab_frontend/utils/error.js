import axios from 'axios';

const HEADINGS = {
  400: 'Bad request',
  404: 'Not found',
  503: 'Service unavailable',
  504: 'Request timed out',
};

export function renderError(res, status, message) {
  const heading = HEADINGS[status] ?? 'Something went wrong';
  res.status(status).render('error', { title: heading, status, heading, message });
}

export function handleError(res, err) {
  // 1. The API replied with an error status
  if (axios.isAxiosError(err) && err.response) {
    const { status, data } = err.response;

    if (status >= 500) {
      console.error('API error:', status, data);
      return renderError(res, 502, 'The lab test service had a problem. Please try again shortly.');
    }

    const message = data?.error ?? data?.errors?.join(' ') ?? 'The request could not be completed.';
    return renderError(res, status, message);
  }

  // 2. The API could not be reached, or was too slow
  if (axios.isAxiosError(err)) {
    console.error('API unreachable:', err.code);
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      return renderError(res, 504, 'The lab test service is taking too long to respond.');
    }
    return renderError(res, 503, 'The lab test service is unavailable. Please try again shortly.');
  }

  // 3. A bug in this app: log everything, show nothing technical
  console.error(err);
  renderError(res, 500, 'Something went wrong on our side.');
}