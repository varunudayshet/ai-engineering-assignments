const realFetch = globalThis.fetch;

/** Start an app on a random port, POST one body, return status and JSON, then close. */
export async function post(app, path, body, { raw = false } = {}) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    const response = await realFetch(`http://127.0.0.1:${server.address().port}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: raw ? body : JSON.stringify(body),
    });
    return { status: response.status, body: await response.json() };
  } finally {
    server.close();
  }
}

// Keep test output readable.
console.log = () => {};
console.error = () => {};
