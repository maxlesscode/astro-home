import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker from "../worker/index.mjs";
const origin = "https://maison.example";
const valid = {
  name: "Personne test",
  email: "contact@example.com",
  message: "Demande fictive de rangement.",
};
function send(fields, env = {}, options = {}) {
  return worker.fetch(
    new Request(origin + "/api/contact", {
      method: "POST",
      headers: { Origin: origin, Accept: "application/json", ...options },
      body: new URLSearchParams(fields),
    }),
    env,
  );
}
test("a request is saved before success", async () => {
  const database = new DatabaseSync(":memory:");
  database.exec(
    readFileSync(
      new URL("../migrations/0001_contact_requests.sql", import.meta.url),
      "utf8",
    ),
  );
  try {
    const response = await send(valid, {
      CONTACT_DB: {
        prepare: (sql) => ({
          bind: (...args) => ({
            run: async () => ({
              success: database.prepare(sql).run(...args).changes === 1,
            }),
          }),
        }),
      },
    });
    assert.equal(response.status, 201);
    assert.equal((await response.json()).ok, true);
    assert.deepEqual(
      {
        ...database
          .prepare("SELECT name,email,message FROM contact_requests")
          .get(),
      },
      valid,
    );
  } finally {
    database.close();
  }
});
test("no success when database is missing or fails", async () => {
  assert.equal((await send(valid)).status, 503);
  assert.equal(
    (
      await send(valid, {
        CONTACT_DB: {
          prepare: () => {
            throw Error("offline");
          },
        },
      })
    ).status,
    503,
  );
});
test("invalid, cross-origin and oversized requests are refused", async () => {
  assert.equal((await send({ ...valid, email: "invalid" })).status, 400);
  assert.equal((await send({ ...valid, website: "bot" })).status, 400);
  assert.equal(
    (await send(valid, {}, { Origin: "https://autre.example" })).status,
    403,
  );
  assert.equal(
    (await send({ ...valid, message: "a".repeat(33000) })).status,
    413,
  );
});

test("the preferred date is optional, validated and included in the stored request", async () => {
  let stored;
  const env = {
    CONTACT_DB: {
      prepare: () => ({
        bind: (...args) => ({
          run: async () => {
            stored = args[3];
            return { success: true };
          },
        }),
      }),
    },
  };
  assert.equal(
    (await send({ ...valid, preferred_date: "2027-02-30" }, env)).status,
    400,
  );
  assert.equal(
    (await send({ ...valid, preferred_date: "2027-02-04" }, env)).status,
    201,
  );
  assert.equal(stored, valid.message + "\n\nDate de préférence : 2027-02-04");
});
