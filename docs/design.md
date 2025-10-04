# Office Stationery Management System - Design System

## Design Philosophy

### Core Principles
- **Clarity Over Complexity**: Every interface element serves a clear purpose
- **Efficiency Through Design**: Streamlined workflows that reduce cognitive load
- **Professional Aesthetic**: Clean, modern design that inspires confidence
- **Accessible First**: Inclusive design that works for all users
- **Scalable Architecture**: Design system that grows with the product

### Visual Language
- **Minimalist Foundation**: Clean layouts with purposeful white space
- **Information Hierarchy**: Clear visual hierarchy guides user attention
- **Consistent Patterns**: Repeated design patterns for familiarity
- **Subtle Sophistication**: Professional polish without unnecessary ornamentation
- **Data-Driven Clarity**: Information presentation optimized for quick comprehension

## Color Palette

### Primary Colors
- **Primary Blue**: `#2563eb` - Main brand color, interactive elements
- **Primary Hover**: `#1d4ed8` - Hover states for primary elements
- **Primary Light**: `#dbeafe` - Light backgrounds, subtle highlights

### Secondary Colors
- **Success Green**: `#059669` - Positive actions, success states
- **Warning Amber**: `#d97706` - Caution, pending states
- **Error Red**: `#dc2626` - Error states, critical alerts
- **Info Cyan**: `#0891b2` - Information, neutral notifications

### Neutral Palette
- **Gray 50**: `#f9fafb` - Page background, card backgrounds
- **Gray 100**: `#f3f4f6` - Section backgrounds, subtle borders
- **Gray 200**: `#e5e7eb` - Borders, dividers
- **Gray 300**: `#d1d5db` - Input borders, inactive states
- **Gray 400**: `#9ca3af` - Secondary text, placeholders
- **Gray 500**: `#6b7280` - Tertiary text, icons
- **Gray 600**: `#4b5563` - Secondary text, labels
- **Gray 700**: `#374151` - Primary text, headings
- **Gray 800**: `#1f2937` - Strong text, important labels
- **Gray 900**: `#111827` - Primary headings, emphasis

### Semantic Colors
- **Background**: `#ffffff` - Primary background
- **Surface**: `#f8fafc` - Secondary background, cards
- **Border**: `#e2e8f0` - Default border color
- **Text Primary**: `#0f172a` - Primary text color
- **Text Secondary**: `#64748b` - Secondary text color
- **Text Disabled**: `#94a3b8` - Disabled text color

## Typography

### Font Family
- **Primary**: Inter, system-ui, -apple-system, sans-serif
- **Monospace**: JetBrains Mono, Consolas, monospace

### Type Scale
- **Heading 1**: 2.5rem (40px) - Page titles, major headings
- **Heading 2**: 2rem (32px) - Section headings, card titles
- **Heading 3**: 1.5rem (24px) - Subsection headings
- **Heading 4**: 1.25rem (20px) - Component titles
- **Heading 5**: 1.125rem (18px) - Small headings
- **Body Large**: 1.125rem (18px) - Important body text
- **Body Regular**: 1rem (16px) - Standard body text
- **Body Small**: 0.875rem (14px) - Secondary text, captions
- **Body Tiny**: 0.75rem (12px) - Labels, metadata

### Font Weights
- **Light**: 300 - Large headings, subtle emphasis
- **Regular**: 400 - Body text, standard content
- **Medium**: 500 - Important text, labels
- **Semibold**: 600 - Headings, strong emphasis
- **Bold**: 700 - Page titles, critical information

### Line Heights
- **Tight**: 1.25 - Headings, compact text
- **Normal**: 1.5 - Body text, readable content
- **Relaxed**: 1.75 - Long-form text, descriptions

## Spacing System

### Base Unit: 4px
- **xs**: 4px - Tight spacing, icon padding
- **sm**: 8px - Small spacing, component padding
- **md**: 16px - Standard spacing, section padding
- **lg**: 24px - Large spacing, card padding
- **xl**: 32px - Extra large spacing, section margins
- **2xl**: 48px - Major spacing, page margins
- **3xl**: 64px - Maximum spacing, hero sections

### Component Spacing
- **Button Padding**: 12px 24px - Standard button padding
- **Input Padding**: 12px 16px - Form input padding
- **Card Padding**: 24px - Card content padding
- **Section Margin**: 32px - Between major sections
- **Element Margin**: 16px - Between related elements

## Component Design

### Buttons

#### Primary Button
```css
background: #2563eb;
color: #ffffff;
border: none;
border-radius: 8px;
padding: 12px 24px;
font-weight: 500;
font-size: 16px;
transition: all 0.2s ease;
```

**States:**
- **Hover**: Background `#1d4ed8`, subtle shadow
- **Active**: Background `#1e40af`, inset shadow
- **Disabled**: Background `#94a3af`, cursor not-allowed
- **Loading**: Spinner icon, disabled state

#### Secondary Button
```css
background: #ffffff;
color: #2563eb;
border: 1px solid #2563eb;
border-radius: 8px;
padding: 12px 24px;
font-weight: 500;
font-size: 16px;
```

#### Danger Button
```css
background: #dc2626;
color: #ffffff;
border: none;
border-radius: 8px;
padding: 12px 24px;
font-weight: 500;
font-size: 16px;
```

### Form Elements

#### Input Fields
```css
background: #ffffff;
border: 1px solid #d1d5db;
border-radius: 6px;
padding: 12px 16px;
font-size: 16px;
color: #0f172a;
transition: border-color 0.2s ease;
```

**States:**
- **Focus**: Border `#2563eb`, outline `2px solid #dbeafe`
- **Error**: Border `#dc2626`, error message below
- **Disabled**: Background `#f3f4f6`, color `#6b7280`

#### Select Dropdown
```css
background: #ffffff;
border: 1px solid #d1d5db;
border-radius: 6px;
padding: 12px 16px;
font-size: 16px;
color: #0f172a;
cursor: pointer;
```

### Cards

#### Standard Card
```css
background: #ffffff;
border: 1px solid #e2e8f0;
border-radius: 12px;
padding: 24px;
box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
transition: box-shadow 0.2s ease;
```

**Hover State:**
```css
box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
transform: translateY(-1px);
```

#### Elevated Card
```css
background: #ffffff;
border: none;
border-radius: 16px;
padding: 32px;
box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
```

### Navigation

#### Top Navigation
```css
background: #ffffff;
border-bottom: 1px solid #e2e8f0;
height: 64px;
padding: 0 32px;
display: flex;
align-items: center;
```

#### Side Navigation
```css
background: #f8fafc;
width: 280px;
height: 100vh;
border-right: 1px solid #e2e8f0;
padding: 24px 0;
```

### Tables

#### Data Table
```css
background: #ffffff;
border: 1px solid #e2e8f0;
border-radius: 8px;
overflow: hidden;
```

**Table Header:**
```css
background: #f8fafc;
border-bottom: 1px solid #e2e8f0;
font-weight: 600;
font-size: 14px;
color: #374151;
padding: 16px;
```

**Table Row:**
```css
border-bottom: 1px solid #f1f5f9;
transition: background-color 0.2s ease;
```

**Table Row Hover:**
```css
background: #f8fafc;
```

## Iconography

### Icon Style
- **Style**: Outline style with 2px stroke weight
- **Size**: 16px, 20px, 24px standard sizes
- **Color**: Current color inheritance
- **Library**: Heroicons as base icon set

### Common Icons
- **Dashboard**: Home icon
- **Products**: Package icon
- **Requests**: Document icon
- **Analytics**: Chart icon
- **Settings**: Cog icon
- **Search**: Magnifying glass
- **Filter**: Funnel icon
- **Export**: Download icon
- **Edit**: Pencil icon
- **Delete**: Trash icon
- **Add**: Plus icon
- **Remove**: Minus icon

## Layout System

### Grid System
- **Container Max Width**: 1280px
- **Grid Columns**: 12-column grid system
- **Gutter**: 24px between columns
- **Margin**: 32px on mobile, 64px on desktop

### Breakpoints
- **Mobile**: 320px - 768px
- **Tablet**: 768px - 1024px
- **Desktop**: 1024px - 1280px
- **Large Desktop**: 1280px+

### Layout Components

#### Page Layout
```css
min-height: 100vh;
background: #f9fafb;
display: grid;
grid-template-columns: 280px 1fr;
grid-template-rows: 64px 1fr;
```

#### Content Area
```css
padding: 32px;
max-width: 1280px;
margin: 0 auto;
```

#### Card Grid
```css
display: grid;
grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
gap: 24px;
```

## Interactive States

### Hover States
- **Buttons**: Slight elevation, color shift
- **Cards**: Subtle lift with increased shadow
- **Links**: Underline appearance, color change
- **Table Rows**: Background color change
- **Form Elements**: Border color change

### Focus States
- **Form Elements**: Blue outline, border color change
- **Buttons**: Blue outline for keyboard navigation
- **Links**: Blue outline for accessibility
- **Interactive Elements**: Clear visual focus indicator

### Loading States
- **Skeleton Loading**: Animated placeholders for content
- **Spinner**: Rotating loader for actions
- **Progress Bars**: Linear progress indicators
- **Button Loading**: Spinner inside button with disabled state

### Empty States
- **Illustrations**: Friendly, informative illustrations
- **Clear Messaging**: Helpful explanation of empty state
- **Action Buttons**: Clear path to add content
- **Consistent Styling**: Same visual treatment across all empty states

## Animation and Motion

### Micro-Interactions
- **Button Press**: Subtle scale down (0.98) on click
- **Card Hover**: Gentle lift with shadow increase
- **Form Validation**: Smooth color transitions
- **Loading States**: Subtle pulse animations

### Page Transitions
- **Fade In**: Content appears with opacity transition
- **Slide In**: Side panels slide in from edges
- **Scale**: Modal dialogs scale in from center
- **Stagger**: List items appear with slight delay

### Animation Principles
- **Duration**: 200-300ms for micro-interactions
- **Easing**: Ease-out for natural feel
- **Performance**: GPU-accelerated transforms
- **Accessibility**: Respect prefers-reduced-motion

## Dark Mode Support

### Dark Mode Colors
- **Background**: `#0f172a`
- **Surface**: `#1e293b`
- **Border**: `#334155`
- **Text Primary**: `#f1f5f9`
- **Text Secondary**: `#cbd5e1`

### Dark Mode Components
- **Cards**: Darker background with subtle borders
- **Forms**: Dark inputs with light text
- **Buttons**: Adjusted colors for dark backgrounds
- **Charts**: Color palette optimized for dark theme

## Accessibility Features

### Color Contrast
- **Text on Background**: Minimum 4.5:1 contrast ratio
- **Interactive Elements**: Clear visual distinction
- **Status Indicators**: Color plus icon/text for clarity
- **Focus Indicators**: High contrast focus outlines

### Typography Accessibility
- **Minimum Size**: 16px for body text
- **Line Height**: 1.5 for optimal readability
- **Font Weight**: Appropriate weight for screen reading
- **Spacing**: Adequate letter and word spacing

### Interactive Accessibility
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: Proper ARIA labels and roles
- **Focus Management**: Logical focus flow
- **Error Handling**: Clear error messages and recovery

## Component Library Integration

### Design Tokens
- **Colors**: CSS custom properties for all colors
- **Spacing**: Consistent spacing scale
- **Typography**: Type scale with responsive adjustments
- **Shadows**: Box shadow scale for elevation

### Component Variants
- **Button Variants**: Primary, secondary, danger, ghost
- **Input Variants**: Text, email, number, textarea, select
- **Card Variants**: Standard, elevated, outlined
- **Alert Variants**: Success, warning, error, info

This design system provides a comprehensive foundation for building a consistent, accessible, and visually appealing office stationery management system. The system emphasizes clarity, efficiency, and professional aesthetics while maintaining flexibility for future growth and customization.