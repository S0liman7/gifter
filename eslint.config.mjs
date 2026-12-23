import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The 3D scene updates three.js objects (cameras, materials, meshes) in place every frame,
    // inside useFrame and effects, which is how three.js and react-three-fiber are meant to be
    // used. The React Compiler is not enabled, so its purity rules do not apply to this folder.
    files: ["components/scene/**/*.{ts,tsx}"],
    rules: {
      "react-hooks/immutability": "off",
      "react-hooks/refs": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts"]),
]);
