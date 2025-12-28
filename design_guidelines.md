# 2torDAG Design Guidelines

## Design Approach: Web3 Education Marketplace
**Reference Inspiration**: Airbnb's trust-building patterns + LinkedIn's professional credibility + Modern Web3 aesthetics (Uniswap, Rainbow Wallet)

**Core Principle**: Create a futuristic yet trustworthy educational platform that balances blockchain innovation with academic credibility.

---

## Typography System

**Font Families** (via Google Fonts):
- Primary: 'Inter' (400, 500, 600, 700) - UI text, body copy
- Accent: 'Space Grotesk' (500, 700) - Headlines, hero text, blockchain-inspired elements

**Hierarchy**:
- Hero Headlines: Space Grotesk 700, text-5xl to text-7xl
- Section Headers: Space Grotesk 700, text-3xl to text-4xl
- Card Titles: Inter 600, text-xl to text-2xl
- Body Text: Inter 400, text-base
- Metadata/Labels: Inter 500, text-sm, uppercase tracking-wide
- Micro-copy: Inter 400, text-xs

---

## Layout & Spacing System

**Tailwind Units**: Use 4, 6, 8, 12, 16, 20, 24 as primary spacing scale
- Component padding: p-6 to p-8
- Section vertical spacing: py-20 (desktop), py-12 (mobile)
- Card gaps in grids: gap-6 to gap-8
- Tight spacing for related elements: space-y-4
- Generous spacing between sections: space-y-24 (desktop), space-y-16 (mobile)

**Container Strategy**:
- Max-width containers: max-w-7xl for main content
- Profile sections: max-w-6xl
- Text-heavy content: max-w-4xl
- Form containers: max-w-2xl

---

## Page Layouts

### Landing Page (Marketing)
**8 Strategic Sections**:

1. **Hero Section** (90vh)
   - Full-width with large hero image showing diverse students collaborating
   - Centered headline + tagline overlay with backdrop-blur-lg on text container
   - Dual CTA buttons (Register as Student / Register as Tutor)
   - Floating university badges/logos (Stanford, MIT, Harvard) with subtle opacity

2. **Trust Indicators Bar** (auto-height)
   - Single row, 4 columns: "10,000+ Students" | "500+ Universities" | "50,000 Sessions" | "4.9★ Average"
   - Center-aligned with icons from Heroicons

3. **How It Works** (auto-height)
   - 3-column grid (stacks on mobile)
   - Step cards with large numbers, icons, title, description
   - Directional arrows between columns (hidden on mobile)

4. **University Network Showcase** (auto-height)
   - Masonry grid or 4-column grid of university cards
   - Each card: University logo, student count, top subjects, "Explore" button
   - Background: Subtle gradient mesh pattern

5. **For Students / For Tutors** (auto-height)
   - 2-column split layout
   - Left: Student benefits with checklist items
   - Right: Tutor benefits with earning potential calculator preview

6. **Live Session Preview** (auto-height)
   - Mock session interface screenshot/illustration showing platform in action
   - Annotations pointing to key features (ratings, secure payment, messaging)

7. **Testimonials Grid** (auto-height)
   - 3-column testimonial cards
   - Each: Student/tutor photo, quote, name, university, rating stars

8. **Final CTA Section** (60vh)
   - Centered content with gradient background overlay
   - Strong headline + email signup form
   - Secondary CTA: "View Demo" button

### Dashboard (Student View)
**Layout**: Sidebar + Main Content (2-column on desktop)

**Sidebar** (w-64, fixed):
- Profile summary card at top
- Navigation menu (Find Tutors, My Sessions, Messages, Settings)
- DAG Credits balance display at bottom

**Main Content Area**:
- Welcome header with user's university badge
- Quick actions: "Book Session" | "Browse Tutors" | "View History"
- Upcoming sessions cards (2-column grid)
- Recommended tutors carousel (horizontal scroll)
- Recent activity feed

### Dashboard (Tutor View)
**Similar Sidebar Structure**:
- Profile completion indicator
- Earnings summary card
- Navigation

**Main Content**:
- Session requests queue (stacked cards, ordered by urgency)
- Today's schedule (timeline view)
- Performance metrics (3-column stats: Total Earnings, Avg Rating, Sessions This Month)
- Student reviews section

### Search/Browse Interface
**Filter Sidebar** (w-80):
- University selector (dropdown)
- Subject tags (multi-select chips)
- Price range slider
- Availability calendar picker
- Rating filter (star selector)

**Results Grid** (3-column on desktop, 1 on mobile):
- Tutor cards with:
  - Profile photo (rounded-full, w-20 h-20)
  - Name + university badge
  - Subjects (tag pills)
  - Rating stars + review count
  - Hourly rate (prominent)
  - "View Profile" button

### Profile Pages (Tutor)
**Hero Section**:
- Split layout: Left = Large profile photo, Right = Details
- Name, university, departments, rating (large and prominent)
- Quick stats row: Sessions completed | Response time | Member since
- "Book Session" floating CTA button (sticky on scroll)

**Content Tabs** (below hero):
- About, Subjects & Expertise, Reviews, Availability

**About Tab**:
- Bio (max-w-3xl)
- Education credentials (card list)
- Verified badges (verified student, subject certifications)

**Subjects Tab**:
- Grid of subject cards, each showing proficiency level and hourly rate

**Reviews Tab**:
- Star distribution chart
- Review cards with student name (anonymized option), rating, text, date

**Availability Tab**:
- Weekly calendar grid showing available time slots

### Session Booking Flow
**Step 1: Subject Selection**
- Large subject cards in grid, click to select

**Step 2: Schedule Picker**
- Calendar view on left, available time slots on right
- Duration selector (30min, 60min, 90min, 120min)

**Step 3: Payment Confirmation**
- Order summary card (centered, max-w-lg)
- Breakdown: Session cost, platform fee, total
- DAG Credits balance display
- "Confirm & Pay" button

**Step 4: Success**
- Checkmark animation
- Session details card
- Meeting link (encrypted icon with "Revealed 5 min before session")
- "Add to Calendar" button

---

## Component Library

### Cards
- **Tutor Card**: border border-opacity-20, rounded-2xl, p-6, hover:shadow-xl transition
- **Session Card**: Includes timestamp badge (top-right), status indicator (colored dot), action buttons
- **University Card**: Larger format, includes background pattern or subtle gradient
- **Stats Card**: Centered icon at top, large number, small label, minimal padding

### Forms
- **Input Fields**: rounded-lg, p-4, border focus:ring-2, full-width
- **Select Dropdowns**: Custom styled with Heroicons chevron
- **Tag Input** (for subjects): Pills with × remove button, rounded-full
- **Star Rating Input**: Interactive, large touch targets (w-8 h-8)

### Buttons
- **Primary CTA**: rounded-lg, px-8 py-4, font-semibold, text-lg
- **Secondary**: outlined variant, same sizing
- **Icon Buttons**: rounded-full, p-3, icon-only
- **Filter Pills**: rounded-full, px-4 py-2, text-sm, toggle states

### Navigation
- **Top Navbar**: Sticky, backdrop-blur-lg, logo left, nav center, wallet/profile right
- **University Badge**: Small circular logo + text, pill shape, appears throughout UI
- **Breadcrumbs**: On profile/session pages, text-sm with / separator

### Data Display
- **Rating Stars**: Use Heroicons star-solid/star-outline, flex gap-1
- **Progress Bars**: rounded-full, h-2, for profile completion or skill levels
- **Badges**: rounded-full, px-3 py-1, text-xs, uppercase, for verified/certified status
- **Avatar**: rounded-full with border-2, sizes: sm (w-10), md (w-16), lg (w-24), xl (w-32)

### Overlays
- **Modal**: max-w-2xl, rounded-2xl, p-8, centered, backdrop-blur
- **Toast Notifications**: Fixed bottom-right, slide-in animation, auto-dismiss
- **Dropdown Menus**: rounded-xl, shadow-2xl, slide-down animation

---

## Responsive Behavior

**Breakpoints**:
- Mobile: Single column, stacked navigation (hamburger menu)
- Tablet (md:): 2-column grids, persistent sidebar for dashboards
- Desktop (lg:): 3-4 column grids, full navigation, fixed sidebars

**Mobile Optimizations**:
- Bottom navigation bar for main actions
- Collapsible filter drawer (instead of sidebar)
- Horizontal scroll for tutor cards
- Simplified hero (60vh instead of 90vh)

---

## Icons
**Library**: Heroicons (via CDN)
**Usage**:
- Navigation: outline variants
- Cards/Features: solid variants for visual weight
- Buttons: 20x20 size paired with text
- Standalone actions: 24x24

---

## Images

**Hero Section**:
- Large background image (1920x1080): Diverse university students in modern study environment, natural lighting
- Alternative: Split-screen with student on left, tutor on right, both engaged in video call

**University Showcase**:
- University building photos or campus scenes (landscape, 800x600)

**How It Works**:
- Illustration or icon-based graphics showing verification → matching → session flow

**Profile Photos**:
- Headshots for tutors/students (square, 400x400 minimum)

**Session Preview**:
- Screenshot or mockup of platform interface showing active tutoring session

**Testimonials**:
- Student/tutor headshots (square, 200x200)

**Background Elements**:
- Subtle gradient mesh patterns for section backgrounds
- Abstract blockchain-inspired geometric patterns (low opacity)

---

## Accessibility Notes
- All form inputs have visible labels
- Color contrast ratios meet WCAG AA standards (will be verified in color phase)
- Focus states clearly visible with ring utilities
- Alt text for all profile images and decorative elements
- Keyboard navigation for all interactive elements
- Screen reader labels for icon-only buttons