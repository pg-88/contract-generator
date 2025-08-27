import { fstatSync, readFileSync, statSync } from "fs";
import * as path from "path";
import { Content, DocumentConfig } from '../model/DocumentConfig';
import { ConfigError } from "../errors/Errors";
import { readFile } from "fs/promises";
import { PageSettings } from "../model/DocumentConfig";

export class ConfigParser {
  private config: DocumentConfig;
  private filePath: string;

  constructor(config: string | DocumentConfig) {
    try {
      this.filePath = path.resolve(config as string);
      this.checkPath();
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  checkPath() {
    try {
      statSync(this.filePath);
      console.debug("readed configuration ");
    } catch (error) {
      throw new ConfigError("path not found " + error);
    }
  }

  async readConfig() {
    try {
      const content = await readFile(this.filePath, 'utf8')
      this.config = JSON.parse(content) as DocumentConfig;
    } catch (error) {
      throw new ConfigError("incorrect file " + error);
    }
  }

  get docConfig(): PageSettings {
    if (this.config)
      return this.config.impostazioniPagina;
  };

  get docContent(): Partial<Content>[] {
    if (this.config)
      return this.config.contenuti;
  }
}
