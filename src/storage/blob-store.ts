export function schemaPath(name: string): string {
  return `db/${name}/schema.json`;
}

export function docsPath(name: string): string {
  return `db/${name}/docs.jsonl`;
}
