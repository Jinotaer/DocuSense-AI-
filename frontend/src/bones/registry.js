import { configureBoneyard } from 'boneyard-js/react'

// Global Boneyard defaults tuned to the DocuSense AI FinSet lavender/violet palette
configureBoneyard({
  color: '#eeedf6',
  darkColor: '#242238',
  shimmerColor: '#f9f8fe',
  darkShimmerColor: '#312e4a',
  animate: 'shimmer',
  speed: '1.6s',
  transition: 240,
  select: 'viewport',
})

// Run `npm run bones` while `npm run dev` is running to auto-generate
// pixel-perfect .bones.json blueprints into src/bones/.
