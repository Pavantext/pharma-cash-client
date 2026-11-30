import { createSerwistRoute } from "@serwist/turbopack";

// Same shape as stocure-client: Next reads these segment-config exports statically.
export const { dynamic, dynamicParams, revalidate, generateStaticParams } =
  createSerwistRoute({
    swSrc: "src/app/pwa/service-worker.ts",
    injectionPoint: "self.__SW_MANIFEST",
  });

const { GET: serwistGet } = createSerwistRoute({
  swSrc: "src/app/pwa/service-worker.ts",
  injectionPoint: "self.__SW_MANIFEST",
});

/** Serve /pwa/sw.js and let it control the whole app (scope "/"). */
export async function GET(
  ...args: Parameters<typeof serwistGet>
): Promise<Response> {
  const response = await serwistGet(...args);
  response.headers.set("Service-Worker-Allowed", "/");
  return response;
}
