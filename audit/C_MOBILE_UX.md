# C. Mobile UX Audit

## Method

This audit combines CSS inspection, rendered-DOM inspection and interaction review. Screenshots were not reviewed by the model because image input is unavailable. Browser automation was used to inspect the rendered DOM. Viewport resizing tools were not available, so mobile behaviour is inferred from CSS media queries and DOM structure, with explicit limitations noted.

## Current mobile model

The application uses a desktop-first shell:

- Fixed 248px sidebar on desktop.
- Sidebar becomes a drawer below 1023px.
- Topbar hides the search box below 1023px.
- Content padding reduces below 767px.
- A bottom navigation bar was recently added for mobile.

This is an adaptation of a desktop interface, not a mobile-first design.

## Navigation

### Strengths

- Route-based navigation is predictable.
- Active nav state is updated.
- Staff tools are hidden unless staff mode is active.

### Weaknesses

- Too many top-level destinations for a phone.
- No clear “My Courses” vs “Course Library” vs “Learning Paths” separation.
- Course-internal navigation is not consistently available as a compact syllabus drawer.
- The bottom navigation includes duplicate routes (`#/learning` used for both Courses and Progress), which is confusing.
- The learner’s current position is not always obvious.

## Touch targets

Observed CSS:

- `.btn`: 38px desktop, 40px mobile.
- `.icon-btn`: 36px desktop, 40px mobile.
- `.input`, `.select`, `.textarea`: 40px.
- `.nav-item`: approximately 33px height.

The directive recommends 44–48px. Many controls remain below this threshold, especially on desktop and in dense lists.

## Typography

- Base body text is 14px in `vector.css`; the recent premium layer sets 15px, and mobile sets 16px.
- This is below the recommended 16px default in parts of the app.
- Heading hierarchy exists but can be oversized in some sections.

## Layout and overflow

- Rendered DOM check at the current viewport showed no horizontal overflow.
- Tables use `.table-wrap` with horizontal scrolling; pages do not scroll horizontally.
- Equations use flex-wrap and may overflow in narrow containers if not wrapped.
- Dense card grids collapse to one column on small screens, but spacing and padding remain variable.

## Lesson experience

- Lessons use structured blocks, which is good.
- Some lessons can be long and are not consistently chunked into mobile sections.
- Knowledge checks are present and well-structured.
- Formula presentation is reasonable but needs consistent mobile containers.

## Laboratory experience

- Laboratories are technically strong but visually dense.
- The electronics lab uses a three-column layout that collapses on smaller screens.
- Touch interaction with diagrams, instruments and inputs is unverified on phones.
- Some labs likely benefit from landscape mode, but this is not consistently disclosed.

## Accessibility

Observed:

- Focus-visible styles exist.
- Reduced-motion support exists.
- Semantic headings and ARIA labels are used in several places.
- Contrast has not been measured in this audit.
- Screen-reader behaviour for dynamic meter and safety updates is not verified.
- Touch targets below recommended size.
- No accessibility statement or help route is implemented.

## Mobile UX verdict

Vector does not yet provide a genuinely usable mobile-first learning experience. It is responsive, but responsiveness is not the same as mobile-first design. The current interface still reflects a desktop application compressed onto smaller screens.
