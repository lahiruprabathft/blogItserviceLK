import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { NitroConfig } from "nitro/types";

const nitro = {
  preset: "node-server",
  compressPublicAssets: { gzip: true, brotli: true },
} satisfies Pick<NitroConfig, "preset" | "compressPublicAssets">;

export default defineConfig({
  nitro,
  tanstackStart: {
    server: { entry: "server" },
  },
});
