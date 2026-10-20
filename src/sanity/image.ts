import { createImageUrlBuilder } from "@sanity/image-url";
import { dataset, projectId } from "./env";

type Source = Parameters<ReturnType<typeof createImageUrlBuilder>["image"]>[0];

const builder = createImageUrlBuilder({ projectId: projectId || "missing-project-id", dataset });

/** Sanity CDN URL builder, e.g. urlFor(img).width(1600).auto("format").url() */
export const urlFor = (source: Source) => builder.image(source);
