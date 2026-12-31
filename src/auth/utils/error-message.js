// ----------------------------------------------------------------------

export function getErrorMessage(error) {
  if (!error) return 'An error occurred';

  if (error instanceof Error) {
    return error.message || error.name || 'An error occurred';
  }

  if (typeof error === 'string') {
    return error;
  }

  if (typeof error === 'object') {
    if (typeof error.data?.message === 'string') return error.data.message;

    if (typeof error.message === 'string') return error.message;

    if (typeof error.error === 'string') return error.error;
  }

  return `Unknown error: ${error}`;
}
