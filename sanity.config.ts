"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./sanity/schema-types.mjs";
import { dataset, projectId } from "./src/sanity/env";
import { singletonTypes, structure } from "./src/sanity/structure";

export default defineConfig({
  name: "ccr-cms",
  title: "Carolina Collegiate Racing",
  basePath: "/studio",
  projectId, dataset,
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter((template) => !singletonTypes.has(template.schemaType)),
  },
  document: {
    newDocumentOptions: (options) => options.filter((option) => !singletonTypes.has(option.templateId)),
    actions: (actions, context) => singletonTypes.has(context.schemaType)
      ? actions.filter((action) => action.action !== "duplicate" && action.action !== "delete")
      : actions,
  },
});
