# UI/UX Blocking Issues - Fixed and Remaining

This document tracks issues that block or interfere with UI/UX changes in the Qualia learning platform.

## ✅ FIXED ISSUES (2025-10-19)

### 1. CRITICAL - Undefined CSS Classes
**Status**: ✅ FIXED

**Problem**: 7 utility classes (`.q-*`) were used but never defined, causing components to render without proper styling.

**Files Affected**:
- `src/components/ui/SectionHeader.tsx`
- `src/components/ui/States.tsx`
- `src/app/mock/page.tsx`

**Solution**: Added all missing class definitions to `src/app/globals.css`:
```css
.q-card - Card component with proper borders and shadows
.q-section - Section layout with flex and spacing
.q-title - Title text styling
.q-subtle - Muted text for secondary info
.q-btn - Base button with 44px min-height
.q-btn-ghost - Transparent button variant
.q-pill - Pill-shaped badge component
```

---

### 2. HIGH - Z-Index Conflicts
**Status**: ✅ FIXED

**Problem**: Multiple components used hardcoded z-index values without proper hierarchy, causing stacking issues.

**Files Affected**:
- `src/components/shell/AppShell.tsx` - z-80
- `src/components/shell/TopNav.tsx` - z-40
- `src/components/BottomNav.tsx` - z-50 (higher than top nav!)
- Various modals and overlays

**Solution**: Established z-index scale system in `@theme`:
```css
--z-hide: -1
--z-base: 0
--z-dropdown: 10
--z-sticky: 20
--z-overlay: 30
--z-modal: 40
--z-popover: 50
--z-toast: 60
--z-tooltip: 70
```

**Usage**:
```tsx
className="sticky top-0 z-[var(--z-sticky)]"
className="fixed inset-0 z-[var(--z-modal)]"
```

---

### 3. HIGH - Duplicate Navigation Component
**Status**: ✅ FIXED

**Problem**: Two navigation components existed:
- `src/components/Nav.tsx` (old, unused)
- `src/components/shell/TopNav.tsx` (current)

Both had different styling approaches and z-index values, creating confusion.

**Solution**: Removed `src/components/Nav.tsx` entirely.

---

### 4. MEDIUM - Legacy Compatibility Classes
**Status**: ✅ FIXED

**Problem**: 5 legacy utility classes that added unnecessary abstraction:
```css
.bg-app (used in layout.tsx)
.bg-surface2
.text-brand
.text-muted (conflicts with Tailwind's text-muted)
.border-subtle
```

**Solution**:
- Replaced `.bg-app` usage in `layout.tsx` with `bg-background text-foreground`
- Removed all legacy classes from `globals.css`
- Components now use design tokens directly

---

## ⚠️ REMAINING ISSUES (Requires Manual Review)

### HIGH PRIORITY

#### 1. Hardcoded Hex Colors & Theme Conflicts
**Impact**: Theme switching doesn't affect all UI elements

**Files to Fix**:
- `src/app/(auth)/signin/page.tsx` - LINE colors `#06C755`, `#05B04A`
- `src/components/shell/AppShell.tsx` - `bg-[#0b0f17]`
- `src/components/shell/TopNav.tsx` - `bg-[#0f1420]`

**Recommendation**: Replace with CSS variables
```tsx
// Before
className="bg-[#0b0f17]"
// After
className="bg-background"
```

---

#### 2. Color Palette Conflicts (`!important` Overrides)
**Impact**: Components using `slate-*`, `zinc-*`, `gray-*` colors have hardcoded values

**File**: `src/app/globals.css` lines 343-356

**Problem**: Uses `!important` to remap colors, but only covers some variants.
- 436+ instances of slate/zinc/gray/blue/indigo colors in codebase
- Only some mapped to design tokens

**Recommendation**: Systematic migration needed
1. Replace all `slate-900` → `bg-card`
2. Replace all `zinc-50` → `text-foreground`
3. Remove `!important` rules once complete

---

### MEDIUM PRIORITY

#### 3. Inline Style Dimensions
**Impact**: Hard to make components responsive

**Files Affected**:
- `src/components/Ring.tsx` - `style={{ width, height }}`
- `src/components/HeatmapGrid.tsx` - `style={{ width: 96, height: 64 }}`
- `src/components/MissionRing.tsx` - `style={{ background: conic-gradient(...) }}`

**Recommendation**: Move to Tailwind classes or CSS variables

---

#### 4. Button Styling Inconsistency
**Impact**: No uniform button styles across app

**Problem**: Mix of:
- Global `.btn` classes in `globals.css`
- Inline Tailwind classes
- Custom component styles

**Recommendation**: Create `Button` component:
```tsx
<Button variant="primary">Click</Button>
<Button variant="ghost">Cancel</Button>
```

---

#### 5. Max-Width Constraints
**Impact**: Inconsistent content width across pages

**Files**:
- `src/components/shell/AppShell.tsx` - `max-w-7xl`
- `src/components/shell/TopNav.tsx` - `max-w-7xl`
- `src/components/BottomNav.tsx` - `max-w-screen-sm`

**Recommendation**: Define in CSS variables:
```css
--max-width-container: 1280px;
```

---

#### 6. Input/Form Styling Hardcoded
**Impact**: Forms won't follow theme changes

**File**: `src/app/globals.css` lines 148-160

**Problem**: Uses `slate-*` colors directly
```css
.input { @apply bg-slate-50 text-slate-900; }
```

**Recommendation**: Use design tokens:
```css
.input { @apply bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]; }
```

---

### LOW PRIORITY

#### 7. Mobile Responsive Issues
**Impact**: Potential layout breaks on some screen sizes

**Recommendation**: Test at 320px, 768px, 1024px, 1440px breakpoints

---

#### 8. Semantic HTML (Card Component)
**Impact**: Minor SEO/accessibility concern

**File**: `src/components/ui/card.tsx`

**Issue**: Uses `<div>` instead of semantic `<section>` or `<article>`

---

## 📋 MIGRATION CHECKLIST

When making UI/UX changes, check for:

- [ ] Using design tokens (not hardcoded colors)
- [ ] Using z-index scale (not arbitrary values)
- [ ] No `!important` in component styles
- [ ] Responsive at all breakpoints
- [ ] Following button component pattern
- [ ] Using semantic HTML when appropriate

---

## 🎨 DESIGN TOKEN REFERENCE

### Colors
```tsx
bg-background         // Page background
bg-card               // Card backgrounds
bg-muted              // Muted backgrounds
bg-primary            // Primary actions
text-foreground       // Main text
text-muted-foreground // Secondary text
border-border         // Borders
```

### Z-Index Scale
```tsx
z-[var(--z-dropdown)]  // 10 - Dropdowns
z-[var(--z-sticky)]    // 20 - Sticky nav
z-[var(--z-overlay)]   // 30 - Overlays
z-[var(--z-modal)]     // 40 - Modals
z-[var(--z-popover)]   // 50 - Popovers
z-[var(--z-toast)]     // 60 - Toast notifications
z-[var(--z-tooltip)]   // 70 - Tooltips
```

---

## 📝 NEXT STEPS

1. **Week 1-2**: Fix hardcoded hex colors
2. **Week 3-4**: Migrate color palette systematically
3. **Month 2**: Refactor inline styles to Tailwind
4. **Month 3**: Create button component system
5. **Ongoing**: Test responsive design at all breakpoints

---

Last Updated: 2025-10-19
Maintainer: Development Team
