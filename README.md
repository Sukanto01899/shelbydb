# Shelby SQL

A lightweight TypeScript ORM / query layer for Shelby Protocol storage.

This project provides a simple way to store and query JSON documents in Shelby storage using a familiar schema + model API.

## 🚀 Quick Start

### 1) Install

```bash
pnpm install
```

### 2) Configure credentials

Create a `.env` or set environment variables for your Shelby API key + private key.

> For local demos you can also just substitute values directly in `examples/demo.ts` (not recommended for production).

### 3) Run the demo

```bash
pnpm run demo
```

This will:
- create a `users` model
- insert a user record
- query the record via `find` / `findOne`

## 📦 What you get

- **Schema-driven models** (via `Schema(...)`)
- **Basic CRUD operations** (create, find, findOne, delete)
- **Storage powered by Shelby Protocol**

## 🧩 Example usage

```ts
import { Schema, ShelbyDB } from "./src/index.js";

const db = new ShelbyDB({
  apiKey: "YOUR_API_KEY",
  privateKey: "ed25519-priv-YOUR_PRIVATE_KEY",
  network: "TESTNET",
  rpc: undefined,
});

const UserSchema = Schema({
  id: { type: "int", required: true },
  name: { type: "string", required: true },
  email: { type: "string", required: true },
});

const User = db.model("users", UserSchema);

await User.create({ id: 1, name: "Alice", email: "alice@mail.com" });
const rows = await User.find({ id: 1 });
console.log(rows);
```

## 🧰 Scripts

- `pnpm run dev` – run the demo via `tsx src/demo.ts`
- `pnpm run build` – compile TypeScript via `tsc`
- `pnpm run start` – run the built output
- `pnpm run demo` – run `examples/demo.ts`

## 📄 Notes

- This is a small wrapper around `@shelby-protocol/sdk` for storing and querying JSON documents.
- Schemas are currently stored as JSON blobs and not enforced at runtime (yet).

---

Happy hacking!
