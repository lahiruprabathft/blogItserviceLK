
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  // Use a Node.js server build for SmartASP.NET
  nitro: {
    preset: "node-server",
  },

  tanstackStart: {
    // Keep your existing custom server entry
    server: { entry: "server" },
  },
});
