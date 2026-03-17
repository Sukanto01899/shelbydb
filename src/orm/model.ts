import { validateRow } from "../schema/validator.js";
import { Query, Row, SchemaDef } from "../types/index.js";

export interface Model<T extends Row> {
  sync(): Promise<void>;
  create(doc: T): Promise<T>;
  insertMany(docs: T[]): Promise<T[]>;
  find(query?: Query): Promise<T[]>;
  findOne(query?: Query): Promise<T | null>;
  deleteOne(query: Query): Promise<number>;
  deleteMany(query: Query): Promise<number>;
}

export interface DatabaseAdapter {
  createTable(name: string, schema: SchemaDef): Promise<void>;
  insert(name: string, data: Row): Promise<void>;
  select?: (name: string, query?: Query) => Promise<Row[]>;
  delete?: (name: string, query: Query, options?: { one?: boolean }) => Promise<number>;
}

export function model<T extends Row>(
  name: string,
  schema: SchemaDef,
  db: DatabaseAdapter
): Model<T> {
  return new ShelbyModel<T>(name, schema, db);
}

class ShelbyModel<T extends Row> implements Model<T> {
  private name: string;
  private schema: SchemaDef;
  private db: DatabaseAdapter;
  private synced: boolean;

  constructor(name: string, schema: SchemaDef, db: DatabaseAdapter) {
    this.name = name;
    this.schema = schema;
    this.db = db;
    this.synced = false;
  }

  async sync(): Promise<void> {
    await this.db.createTable(this.name, this.schema);
    this.synced = true;
  }

  async create(doc: T): Promise<T> {
    await this.ensureSynced();
    const result = validateRow(this.schema, doc);
    if (!result.ok) {
      throw new Error(result.errors.join(", "));
    }
    await this.db.insert(this.name, result.row);
    return result.row as T;
  }

  async insertMany(docs: T[]): Promise<T[]> {
    await this.ensureSynced();
    const output: T[] = [];
    for (const doc of docs) {
      const result = validateRow(this.schema, doc);
      if (!result.ok) {
        throw new Error(result.errors.join(", "));
      }
      await this.db.insert(this.name, result.row);
      output.push(result.row as T);
    }
    return output;
  }

  async find(query?: Query): Promise<T[]> {
    if (!this.db.select) {
      throw new Error("select is not implemented in the database adapter");
    }
    const rows = await this.db.select(this.name, query);
    return rows as T[];
  }

  async findOne(query?: Query): Promise<T | null> {
    const rows = await this.find(query);
    return rows.length > 0 ? rows[0] : null;
  }

  async deleteOne(query: Query): Promise<number> {
    if (!this.db.delete) {
      throw new Error("delete is not implemented in the database adapter");
    }
    return this.db.delete(this.name, query, { one: true });
  }

  async deleteMany(query: Query): Promise<number> {
    if (!this.db.delete) {
      throw new Error("delete is not implemented in the database adapter");
    }
    return this.db.delete(this.name, query, { one: false });
  }

  private async ensureSynced(): Promise<void> {
    if (!this.synced) {
      await this.sync();
    }
  }
}
