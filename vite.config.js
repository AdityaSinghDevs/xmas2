// her copy (npm run build) leaves out the notes tool; it stays for reviewing under `npx vite`
const noNotes = { name: 'no-notes', apply: 'build', transformIndexHtml: h => h.replace(/<script src="notes\.js"><\/script>.*\n/, '') }
export default { base: './', plugins: [noNotes], build: { target: 'es2022', chunkSizeWarningLimit: 2000 } }
