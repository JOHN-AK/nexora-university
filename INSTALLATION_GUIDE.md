# Phase 1 Setup - Installation Commands

## Required npm Packages

Run these commands to install all premium dependencies:

### Frontend Dependencies
```bash
cd FrontEnd
npm install framer-motion gsap @react-three/fiber @react-three/drei three recharts date-fns clsx
```

### Package Breakdown:
- **framer-motion** - React animation library for micro-interactions, page transitions
- **gsap** - Professional animation library for scroll effects, timelines
- **@react-three/fiber** - React renderer for Three.js (3D graphics)
- **@react-three/drei** - Helper components for React Three Fiber
- **three** - Core 3D graphics library
- **recharts** - Chart library for data visualization
- **date-fns** - Modern date utility library
- **clsx** - Utility for conditional className strings

### After Installation:
1. Import design system in `src/index.css`:
   ```css
   @import './styles/design-system.css';
   ```

2. Verify installation:
   ```bash
   npm list framer-motion gsap three
   ```

## What We've Created So Far:

✅ **Design System** (`src/styles/design-system.css`)
   - Color palette
   - Typography scale
   - Spacing system
   - Animation utilities
   - CSS custom properties

✅ **Animation Utilities** (`src/utils/animations.js`)
   - Framer Motion variants
   - GSAP configs
   - Counter animations
   - Scroll observers
   - Mouse follow effects

✅ **UI Components** (`src/components/ui/`)
   - Button.jsx - Premium button with variants, loading states
   - Card.jsx - Responsive card with hover effects

## Next Steps After Installation:

1. Update `src/index.css` to import design system
2. Create remaining UI components (Input, Modal, Spinner, etc.)
3. Enhance HomePage with GSAP scroll animations
4. Transform LoginPage with Framer Motion
5. Add 3D charts to AdminDashboard

## Ready to Continue?

Once you run the npm install command above, I'll continue building:
- Input component with animated labels
- Modal component with smooth transitions
- Spinner/Loading components
- Toast notification system
- Enhanced public pages with animations
- 3D dashboard visualizations

---

**Status:** Waiting for npm package installation
**Current Phase:** Phase 1 - Foundation & Setup (70% complete)
