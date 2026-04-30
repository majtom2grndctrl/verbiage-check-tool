// retext-intensify and retext-passive v5 ship without TypeScript declarations.
declare module "retext-intensify" {
  import type { Plugin } from "unified";
  const plugin: Plugin;
  export default plugin;
}

declare module "retext-passive" {
  import type { Plugin } from "unified";
  const plugin: Plugin;
  export default plugin;
}
