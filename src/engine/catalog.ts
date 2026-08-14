import type { DecisionRecord, RegistryEntry } from "../domain/types";

export interface Catalog {
  decisions: DecisionRecord[];
  requirements: RegistryEntry[];
  risks: RegistryEntry[];
}
