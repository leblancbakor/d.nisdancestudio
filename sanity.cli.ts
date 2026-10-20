import { defineCliConfig } from "sanity/cli";

// Project ID is public (it ships in the site's JS), so it lives here too:
// `sanity login` / `npm run seed:import` then work without env setup.
export default defineCliConfig({
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "jcp0w9dz",
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  },
});
