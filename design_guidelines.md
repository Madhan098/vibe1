# CodeMind PWA - Design Guidelines

## Design Approach: Reference-Based Hybrid

**Primary Inspirations:**
- **Linear**: Clean typography, purposeful spacing, developer-focused aesthetics
- **VS Code**: Familiar code editor patterns, dark-friendly interfaces
- **Stripe**: Marketing page sophistication with technical credibility
- **Notion**: Progressive onboarding, contextual guidance

**Core Principle**: Bridge the gap between marketing appeal and developer tool functionality - exciting enough to attract, professional enough to trust.

---

## Typography System

**Font Stack:**
- **Primary**: Inter (via Google Fonts CDN) - UI elements, body text
- **Code/Technical**: JetBrains Mono - code editor, technical snippets

**Hierarchy:**
- Hero Headlines: `text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight`
- Section Headers: `text-3xl md:text-4xl font-bold`
- Subsection Headers: `text-2xl md:text-3xl font-semibold`
- Body Large: `text-lg md:text-xl leading-relaxed`
- Body Regular: `text-base leading-relaxed`
- Code Snippets: `text-sm font-mono`
- Captions/Meta: `text-sm text-opacity-70`

---

## Layout & Spacing System

**Spacing Primitives**: Use Tailwind units of **4, 8, 12, 16, 24, 32** for consistency
- Component padding: `p-4` (mobile), `p-8` (tablet), `p-12` (desktop)
- Section vertical spacing: `py-16 md:py-24 lg:py-32`
- Element gaps: `gap-4` (tight), `gap-8` (standard), `gap-12` (loose)

**Container Strategy:**
- Full-width sections: `w-full` with inner `max-w-7xl mx-auto px-4 md:px-8`
- Content sections: `max-w-6xl mx-auto`
- Text-heavy areas: `max-w-4xl mx-auto`

**Grid Patterns:**
- Feature cards: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8`
- Dashboard stats: `grid grid-cols-2 md:grid-cols-4 gap-4`
- Code examples: Single column `max-w-3xl` for readability

---

## Landing Page Structure

### Hero Section (90vh)
**Layout:** Full-width with centered content + background gradient effect
- Headline + subheadline: Centered, `max-w-4xl mx-auto`
- CTA button: Large `px-8 py-4 text-lg rounded-lg` with subtle shadow
- Social proof badge below: "Built for StudentSmart Hackathon 2025"
- **Background:** Animated gradient mesh (CSS gradients, subtle movement)

### Value Propositions (Auto height, py-24)
**Layout:** 3-column grid on desktop, stacked mobile
- Icon container: `w-16 h-16 rounded-2xl` with icon centered
- Title: `text-xl font-semibold mb-4`
- Description: `text-base leading-relaxed`
- Cards: Elevated with `rounded-xl shadow-lg p-8 backdrop-blur-sm`

### Problem/Solution Showcase (Auto height, py-32)
**Layout:** Split screen - 2 columns on desktop
- Left: "Generic AI" with messy code snippet
- Right: "CodeMind" with clean code snippet  
- Code snippets: `rounded-lg p-6 font-mono text-sm` with syntax highlighting
- Central divider: Vertical line with "VS" badge

### Innovation Features (Auto height, py-24)
**Layout:** Staggered asymmetric grid
- Feature 1: Left-aligned with demo on right
- Feature 2: Right-aligned with demo on left
- Feature 3: Left-aligned with demo on right
- Demo areas: `aspect-video rounded-xl` showing animated UI mockups

### Social Proof + CTA (Auto height, py-16)
**Layout:** Centered with background accent
- Final headline: `text-4xl font-bold mb-8`
- Primary CTA: Extra large `px-12 py-5 text-xl rounded-xl`

---

## Onboarding Flow Components

### Step Containers
**Layout:** Card-based progression
- Main card: `max-w-2xl mx-auto rounded-2xl shadow-2xl p-12`
- Progress indicator: `flex justify-center gap-2 mb-12` with dots
- Content area: `space-y-8`

### Selection Cards (Quiz/Pathway)
**Layout:** Vertical stack with hover states
- Card: `rounded-xl border-2 p-6 cursor-pointer transition-all`
- Icon/Emoji: `text-4xl mb-4`
- Title: `text-xl font-semibold mb-2`
- Description: `text-base`
- Spacing between cards: `gap-4`

### Code Upload Area
**Layout:** Drag-and-drop zone
- Container: `border-2 border-dashed rounded-xl p-12 text-center min-h-64`
- Upload icon: Large centered
- Instructions: Multi-line with file type hints

---

## Dashboard Layout

### Main Dashboard Grid
**Layout:** Sidebar + main content area
- Sidebar: `w-64 fixed h-screen p-4` (collapsible on mobile)
- Main content: `ml-64 p-8` (full width on mobile)
- Top bar: `flex justify-between items-center mb-8 pb-4 border-b-2`

### Stats Cards
**Layout:** 4-column grid (responsive)
- Card: `rounded-xl p-6 shadow-md`
- Metric number: `text-4xl font-bold mb-2`
- Label: `text-sm uppercase tracking-wide`
- Icon: Top-right corner `w-8 h-8`

### Code Editor Area
**Layout:** Full-width Monaco integration
- Container: `rounded-lg overflow-hidden shadow-xl min-h-[600px]`
- Toolbar: `flex justify-between items-center p-4 border-b-2`
- Editor: Monaco fills remaining space
- AI suggestions panel: `w-80 border-l-2 p-4` (toggleable)

---

## Component Library

### Buttons
- Primary: Large rounded corners `rounded-lg px-6 py-3`, bold text
- Secondary: Outlined version with transparent background
- Icon buttons: Square `w-10 h-10 rounded-lg` centered icon
- CTA on images: Backdrop blur `backdrop-blur-md bg-white/20` with solid text

### Form Inputs
- Text fields: `rounded-lg border-2 px-4 py-3 w-full focus:ring-4`
- Labels: `text-sm font-medium mb-2 block`
- Error states: Red border with message below
- Success states: Green border with checkmark icon

### Cards
- Standard: `rounded-xl shadow-lg p-6`
- Interactive: Add `hover:shadow-2xl transition-shadow cursor-pointer`
- Bordered: `border-2 rounded-xl p-6` for less visual weight

### Navigation
- Top nav: `flex justify-between items-center px-8 py-4 border-b-2`
- Sidebar nav: `space-y-2` with icon + label pattern
- Nav items: `flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-opacity-10`

---

## Images

### Hero Section
**Large background image**: Abstract code visualization or gradient mesh with floating UI elements. Position: `absolute inset-0 opacity-20` behind content. Style: Blurred, ethereal, non-distracting.

### Problem/Solution Section
**Code screenshots**: Side-by-side comparison images showing messy vs. clean code. Size: `max-w-md aspect-square rounded-lg shadow-xl`

### Feature Demos
**Animated mockups**: Browser window frames showing CodeMind interface in action. Size: `aspect-video w-full rounded-lg` with subtle shadow.

### User Profile Pictures
**OAuth avatars**: Circular `w-10 h-10 rounded-full` in navigation and dashboard.

---

## Accessibility & Polish

- All interactive elements: Minimum `44x44px` touch targets
- Focus states: Clear `ring-4` outline on all inputs and buttons
- Skip links: "Skip to main content" for keyboard users
- Semantic HTML: Proper heading hierarchy, landmark regions
- Loading states: Skeleton screens matching final layout
- Error boundaries: Friendly error messages with recovery actions
- Empty states: Helpful illustrations with clear next actions

---

**Key Differentiator**: Every section should feel purposeful and complete. Avoid generic patterns - use asymmetric layouts, varied content densities, and developer-friendly aesthetics that build trust while maintaining visual sophistication.