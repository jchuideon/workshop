import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { execSync } from 'child_process';

function gitHash(): string {
  try {
    return execSync('git rev-parse --short HEAD').toString().trim();
  } catch {
    return 'unknown';
  }
}

const assemblyDate = new Date().toISOString().slice(0, 10);

export default defineConfig({
  plugins: [react()],
  define: {
    __BUILD_CODE__: JSON.stringify(gitHash()),
    __ASSEMBLY_DATE__: JSON.stringify(assemblyDate),
    // Override at build time via VITE_SIGNOFF_DATE=YYYY-MM-DD; defaults to assembly date
    __SIGNOFF_DATE__: JSON.stringify(process.env.VITE_SIGNOFF_DATE ?? assemblyDate),
  },
  server: { port: 3000 },
});
