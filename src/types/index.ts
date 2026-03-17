import { ShelbyRPCConfig } from "@shelby-protocol/sdk/node";

export interface ShelbyConfig {
  rpc: ShelbyRPCConfig | undefined;
  apiKey: string;
  network: "TESTNET" | "SHELBYNET";
  privateKey: string;
}

export type FieldType =
  | "string"
  | "int"
  | "float"
  | "bool"
  | "string[]"
  | "int[]";

export interface SchemaField {
  type: FieldType;
  required?: boolean;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  default?: any;
}

export type SchemaDef = Record<string, SchemaField>;
export type Row = Record<string, any>;

export interface Query {
  [field: string]: any; // MVP: equality only
}
