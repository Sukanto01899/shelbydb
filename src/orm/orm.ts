import { ShelbySQL } from "../core/database.js";
import { ShelbyConfig, SchemaDef } from "../types/index.js";
import { model, Model } from "./model.js";

export class ShelbyDB {
  private db: ShelbySQL;

  constructor(config: ShelbyConfig) {
    this.db = new ShelbySQL(config);
  }

  model<T extends Record<string, any>>(
    name: string,
    schema: SchemaDef,
  ): Model<T> {
    return model<T>(name, schema, this.db);
  }
}
