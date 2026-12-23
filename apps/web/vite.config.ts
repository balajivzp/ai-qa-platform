import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// REACT 9.2 (Must, new projects): React Compiler. With @vitejs/plugin-react 6 the compiler runs through
// @rolldown/plugin-babel and babel-plugin-react-compiler (the plugin no longer has a `babel` option).
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
})
