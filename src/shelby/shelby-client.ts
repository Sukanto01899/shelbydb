import { ShelbyConfig } from "../types/index.js";
import { Network } from "@aptos-labs/ts-sdk";
import { ShelbyNodeClient, ShelbyRPCConfig } from "@shelby-protocol/sdk/node";
import { Account, Ed25519Account, Ed25519PrivateKey } from "@aptos-labs/ts-sdk";

export class ShelbyClient {
  private rpc: ShelbyRPCConfig | undefined;
  private apiKey: string;
  private network: "TESTNET" | "SHELBYNET";
  private privateKey: string;
  private account: Account;
  private client: ShelbyNodeClient;

  constructor(config: ShelbyConfig) {
    this.rpc = config.rpc;
    this.apiKey = config.apiKey;
    this.network = config.network;
    this.privateKey = config.privateKey;

    this.client = new ShelbyNodeClient({
      network: this.toSdkNetwork(this.network),
      apiKey: this.apiKey,
      rpc: this.rpc,
    });

    this.account = new Ed25519Account({
      privateKey: new Ed25519PrivateKey(this.privateKey),
    });
  }

  private toSdkNetwork(net: "TESTNET" | "SHELBYNET") {
    switch (net) {
      case "TESTNET":
        return Network.TESTNET;
      case "SHELBYNET":
        return Network.SHELBYNET;
    }
  }

  async uploadBlob(path: string, data: string | Uint8Array) {
    const bytes: Uint8Array =
      typeof data === "string" ? new TextEncoder().encode(data) : data;
    try {
      const upload = await this.client.upload({
        signer: this.account,
        blobData: bytes,
        blobName: path,
        expirationMicros: (1000 * 60 * 60 * 24 * 30 + Date.now()) * 1000, // 30 days
      });

      console.log(upload);
    } catch (error) {
      console.log(error);
    }
  }

  async downloadBlob(path: string): Promise<string | null> {
    try {
      const result: any = await this.client.download({
        account: this.account.accountAddress,
        blobName: path,
      });

      if (typeof result === "string") {
        return result;
      }

      if (result instanceof Uint8Array) {
        return new TextDecoder().decode(result);
      }

      if (result?.data instanceof Uint8Array) {
        return new TextDecoder().decode(result.data);
      }

      return null;
    } catch (error) {
      console.log(error);
      return null;
    }
  }
}
//   end of class
