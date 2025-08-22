import { readFileSync } from "fs";
import path from "path";
import { DocumentConfig } from '../model/DocumentConfig';
import { ConfigError } from "../errors/Errors";

export class ConfigParser {
  readonly config: DocumentConfig;

  constructor(config: string | DocumentConfig) {
    try {
      const fileConfPath = path.resolve(config as string);
      console.log(fileConfPath);

    } catch (error) {

      throw new ConfigError(error);
    }
  }

}
