import { ShelbyClient } from "../shelby/shelby-client.js";
import { docsPath, schemaPath } from "../storage/blob-store.js";
import { Query, Row, SchemaDef, ShelbyConfig } from "../types/index.js";

export class ShelbySQL {
  private ShelbyClient: ShelbyClient;

  constructor(config: ShelbyConfig) {
    this.ShelbyClient = new ShelbyClient(config);
  }

  async createTable(name: string, schema: SchemaDef): Promise<void> {
    await this.ShelbyClient.uploadBlob(
      schemaPath(name),
      JSON.stringify(schema),
    );
  }

  async insert(name: string, data: Row): Promise<void> {
    const path = docsPath(name);
    const existing = await this.ShelbyClient.downloadBlob(path);
    const line = JSON.stringify(data);
    const next =
      existing && existing.length > 0 ? `${existing}\n${line}` : line;
    await this.ShelbyClient.uploadBlob(path, next);
  }

  async select(name: string, query?: Query): Promise<Row[]> {
    const content = await this.ShelbyClient.downloadBlob(docsPath(name));
    if (!content || content.trim().length === 0) {
      return [];
    }

    const rows = parseJsonLines(content);

    if (!query) {
      return rows;
    }

    return rows.filter((row) => matchQuery(row, query));
  }

  async delete(
    name: string,
    query: Query,
    options?: { one?: boolean },
  ): Promise<number> {
    const content = await this.ShelbyClient.downloadBlob(docsPath(name));
    if (!content || content.trim().length === 0) {
      return 0;
    }

    const rows = parseJsonLines(content);

    const kept: Row[] = [];
    let deleted = 0;
    for (const row of rows) {
      if (matchQuery(row, query) && (!options?.one || deleted === 0)) {
        deleted += 1;
        continue;
      }
      kept.push(row);
    }

    await this.ShelbyClient.uploadBlob(
      docsPath(name),
      stringifyJsonLines(kept),
    );
    return deleted;
  }
}

function parseJsonLines(content: string): Row[] {
  return content
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => JSON.parse(line));
}

function stringifyJsonLines(rows: Row[]): string {
  return rows.map((row) => JSON.stringify(row)).join("\n");
}

function matchQuery(row: Row, query: Query): boolean {
  for (const [key, value] of Object.entries(query)) {
    if (row[key] !== value) {
      return false;
    }
  }
  return true;
}
