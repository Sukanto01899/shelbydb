import { FieldType, Row, SchemaDef } from "../types/index.js";

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  row: Row;
}

export function validateRow(schema: SchemaDef, row: Row): ValidationResult {
  const errors: string[] = [];
  const out: Row = { ...row };

  for (const [key, rule] of Object.entries(schema)) {
    const value = out[key];

    if ((value === undefined || value === null) && rule.default !== undefined) {
      out[key] = rule.default;
    }

    if (rule.required && (out[key] === undefined || out[key] === null)) {
      errors.push(`Missing required field: ${key}`);
      continue;
    }

    if (out[key] === undefined || out[key] === null) {
      continue;
    }

    if (!typeOk(out[key], rule.type)) {
      errors.push(`Type mismatch: ${key} expected ${rule.type}`);
      continue;
    }

    if (rule.type === "string") {
      const s = out[key] as string;
      if (rule.minLength !== undefined && s.length < rule.minLength) {
        errors.push(`${key} minLength ${rule.minLength}`);
      }
      if (rule.maxLength !== undefined && s.length > rule.maxLength) {
        errors.push(`${key} maxLength ${rule.maxLength}`);
      }
      if (rule.pattern && !new RegExp(rule.pattern).test(s)) {
        errors.push(`${key} pattern mismatch`);
      }
    }

    if (rule.type === "int" || rule.type === "float") {
      const n = out[key] as number;
      if (rule.min !== undefined && n < rule.min) {
        errors.push(`${key} min ${rule.min}`);
      }
      if (rule.max !== undefined && n > rule.max) {
        errors.push(`${key} max ${rule.max}`);
      }
    }
  }

  return { ok: errors.length === 0, errors, row: out };
}

function typeOk(value: any, type: FieldType): boolean {
  switch (type) {
    case "string":
      return typeof value === "string";
    case "int":
      return Number.isInteger(value);
    case "float":
      return typeof value === "number" && !Number.isNaN(value);
    case "bool":
      return typeof value === "boolean";
    case "string[]":
      return Array.isArray(value) && value.every((v) => typeof v === "string");
    case "int[]":
      return Array.isArray(value) && value.every((v) => Number.isInteger(v));
    default:
      return false;
  }
}
