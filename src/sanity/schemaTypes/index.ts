import { documentTypes } from "./documents";
import { objectTypes } from "./objects";
import { singletonTypes } from "./singletons";

export { singletonNames } from "./singletons";

export const schemaTypes = [...objectTypes, ...singletonTypes, ...documentTypes];
