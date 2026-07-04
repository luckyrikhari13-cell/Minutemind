const test = require("node:test");
const assert = require("node:assert/strict");

const app = require("../src/app");

test("POST /meeting/upload accepts a valid MP3 upload", async () => {
  const server = app.listen(0);

  try {
    await new Promise((resolve) => server.once("listening", resolve));

    const { port } = server.address();
    const formData = new FormData();
    const audioBlob = new Blob(["fake mp3 content"], { type: "audio/mpeg" });
    formData.append("audio", audioBlob, "sample.mp3");

    const response = await fetch(`http://127.0.0.1:${port}/meeting/upload`, {
      method: "POST",
      body: formData,
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(typeof body.filename, "string");
    assert.match(body.filename, /\.mp3$/i);
    assert.equal(body.originalName, "sample.mp3");
  } finally {
    await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
});
