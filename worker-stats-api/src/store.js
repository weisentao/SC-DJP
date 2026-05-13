import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { seedData } from "./seed.js";
import { deepClone } from "./utils.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const dataDir = path.join(rootDir, "data");
const dbFile = path.join(dataDir, "db.json");

export class JsonStore {
  constructor(file = dbFile) {
    this.file = file;
    this.data = null;
  }

  load() {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    if (!fs.existsSync(this.file)) {
      this.data = deepClone(seedData);
      this.save();
      return this.data;
    }
    const raw = fs.readFileSync(this.file, "utf8");
    this.data = raw.trim() ? JSON.parse(raw) : deepClone(seedData);
    this.mergeDefaults();
    this.save();
    return this.data;
  }

  getData() {
    if (!this.data) {
      return this.load();
    }
    return this.data;
  }

  save() {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    fs.writeFileSync(this.file, `${JSON.stringify(this.data, null, 2)}\n`, "utf8");
  }

  reset() {
    this.data = deepClone(seedData);
    this.save();
  }

  transaction(callback) {
    const before = deepClone(this.getData());
    try {
      const result = callback(this.data);
      this.save();
      return result;
    } catch (error) {
      this.data = before;
      throw error;
    }
  }

  mergeDefaults() {
    const data = this.data;
    for (const [key, value] of Object.entries(seedData)) {
      if (!Object.prototype.hasOwnProperty.call(data, key)) {
        data[key] = deepClone(value);
      }
    }
  }
}

export const store = new JsonStore();
