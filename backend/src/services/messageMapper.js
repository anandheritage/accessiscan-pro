/**
 * Plain Language Message Mapper
 * Maps technical violation IDs to human-readable, non-developer-friendly descriptions.
 * Includes Shopify-specific fix instructions, before/after code examples,
 * affected user descriptions, and structured step-by-step fix guides.
 */

const PLAIN_LANGUAGE_MAP = {
  // === Images ===
  'image-alt': {
    title: 'Image Missing Description',
    whatIsWrong: 'An image on your page does not have alternative text (alt text). Screen readers cannot describe this image to blind users — they will hear nothing or just the filename.',
    whyItMatters: 'Blind and low-vision users rely on alt text to understand images. Missing alt text also violates ADA requirements and can lead to legal action. About 7.6 million Americans have a visual disability.',
    howToFix: 'Step 1: Go to your Shopify admin and find the page with this image.\nStep 2: Click on the image to select it.\nStep 3: Look for the "Alt text" field (sometimes labeled "Image description").\nStep 4: Write a short description of what the image shows — be specific (e.g., "Red leather handbag with gold buckle" not just "handbag").\nStep 5: Save the changes.',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Blind users, low-vision users, users with slow internet (alt text shows while images load)',
    beforeAfter: {
      before: '<img src="jacket.jpg">',
      after: '<img src="jacket.jpg" alt="Women\'s blue denim jacket, front view">',
      explanation: 'Add the alt attribute with a clear description of the image',
    },
  },
  'input-image-alt': {
    title: 'Image Button Missing Label',
    whatIsWrong: 'An image used as a button does not have alt text describing what it does. Screen reader users hear "button" but have no idea what it does.',
    whyItMatters: 'Screen reader users cannot tell what this button does, making critical functionality unusable.',
    howToFix: 'Step 1: Find the image button in your code or admin panel.\nStep 2: Add alt text that describes the button\'s action — not the image, but what happens when clicked.\nStep 3: Use action words like "Search", "Submit", "Add to cart".',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Blind users, keyboard-only users',
    beforeAfter: {
      before: '<input type="image" src="search-icon.png">',
      after: '<input type="image" src="search-icon.png" alt="Search">',
      explanation: 'Add alt text describing the button action, not the image itself',
    },
  },
  'role-img-alt': {
    title: 'Icon/SVG Missing Description',
    whatIsWrong: 'An icon or SVG image with role="img" does not have a text description. Screen readers know it\'s an image but can\'t tell users what it represents.',
    whyItMatters: 'Screen reader users miss the meaning the icon conveys — like a shopping cart icon, search icon, or warning icon.',
    howToFix: 'Step 1: Find the icon element in your code.\nStep 2: Add aria-label describing what the icon means.\nStep 3: If the icon is purely decorative, add aria-hidden="true" instead.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Blind users, low-vision users',
    beforeAfter: {
      before: '<svg role="img"><!-- cart icon --></svg>',
      after: '<svg role="img" aria-label="Shopping cart"><!-- cart icon --></svg>',
      explanation: 'Add aria-label to describe the icon\'s meaning',
    },
  },
  'svg-img-alt': {
    title: 'SVG Image Missing Description',
    whatIsWrong: 'An SVG image does not have accessible text. Screen readers skip it entirely, so blind users miss the information.',
    whyItMatters: 'If the SVG conveys information (like a logo, chart, or icon), blind users miss it completely.',
    howToFix: 'Step 1: Open the SVG element in the code.\nStep 2: Add a <title> element as the first child inside the SVG.\nStep 3: Add role="img" and aria-labelledby pointing to the title.\nStep 4: If the SVG is decorative only, add aria-hidden="true" and role="presentation".',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Blind users, low-vision users using screen readers',
    beforeAfter: {
      before: '<svg><path d="..."/></svg>',
      after: '<svg role="img" aria-labelledby="logo-title">\n  <title id="logo-title">Company Logo</title>\n  <path d="..."/>\n</svg>',
      explanation: 'Add a <title> inside the SVG and reference it with aria-labelledby',
    },
  },
  'object-alt': {
    title: 'Embedded Object Missing Description',
    whatIsWrong: 'An embedded object (like a Flash or media file) does not have alternative text. Users who can\'t see or interact with it get nothing.',
    whyItMatters: 'Users who cannot see or interact with the embedded content need a text alternative to understand what it provides.',
    howToFix: 'Step 1: Find the <object> tag in the code.\nStep 2: Add descriptive text content inside the <object> tag as a fallback.\nStep 3: This text will show for users who can\'t view the embedded content.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Blind users, users with assistive technology, users with plugins disabled',
  },

  // === Color & Contrast ===
  'color-contrast': {
    title: 'Text Hard to Read (Low Contrast)',
    whatIsWrong: 'The text color and background color are too similar, making the text hard to read. This affects everyone, but especially people with low vision or color blindness.',
    whyItMatters: 'About 1 in 12 men and 1 in 200 women have color vision issues. Low contrast text is also difficult for everyone in bright sunlight or on older screens. This is the #1 most commonly cited ADA violation.',
    howToFix: 'Step 1: Use a free contrast checker tool (like webaim.org/resources/contrastchecker).\nStep 2: Enter your current text color and background color.\nStep 3: Adjust colors until you reach at least 4.5:1 contrast ratio for normal text.\nStep 4: For large text (18px bold or 24px regular), the minimum is 3:1.\nStep 5: Update the colors in your Shopify theme settings or CSS file.',
    estimatedEffort: '10 minutes',
    affectedUsers: 'Low-vision users, color-blind users, elderly users, everyone in bright sunlight',
    beforeAfter: {
      before: 'color: #999999; background: #ffffff;\n/* Contrast ratio: 2.85:1 — FAILS */',
      after: 'color: #595959; background: #ffffff;\n/* Contrast ratio: 7.0:1 — PASSES AA & AAA */',
      explanation: 'Make text darker (or background lighter) until contrast ratio reaches 4.5:1 minimum',
    },
  },
  'color-contrast-enhanced': {
    title: 'Text Contrast Below AAA Standard',
    whatIsWrong: 'The text meets the minimum contrast requirement (AA level, 4.5:1) but does not meet the enhanced contrast requirement (AAA level, 7:1).',
    whyItMatters: 'Higher contrast makes text easier to read for everyone, especially people with moderate vision loss. Reaching AAA shows a strong commitment to accessibility.',
    howToFix: 'Step 1: Check current contrast ratio with a contrast checker tool.\nStep 2: Increase contrast to at least 7:1 for normal text.\nStep 3: For large text, aim for at least 4.5:1.',
    estimatedEffort: '10 minutes',
    affectedUsers: 'Low-vision users, elderly users',
  },
  'link-in-text-block': {
    title: 'Link Not Distinguishable from Text',
    whatIsWrong: 'A link within a paragraph is only distinguished by color — there is no underline or other visual cue. Color-blind users can\'t tell it\'s a link.',
    whyItMatters: 'About 8% of men are color-blind. If links rely only on color, these users literally cannot see which text is clickable.',
    howToFix: 'Step 1: Add underlines to links inside text blocks.\nStep 2: Alternatively, make links bold AND a different color.\nStep 3: In Shopify theme settings, look for "Link style" or edit the CSS to add text-decoration: underline.',
    estimatedEffort: '10 minutes',
    affectedUsers: 'Color-blind users (8% of men), low-vision users',
    beforeAfter: {
      before: 'a { color: blue; text-decoration: none; }',
      after: 'a { color: blue; text-decoration: underline; }',
      explanation: 'Add underline so links are visible without relying on color alone',
    },
  },

  // === Forms ===
  'label': {
    title: 'Form Field Missing Label',
    whatIsWrong: 'A form field (text box, dropdown, checkbox, etc.) does not have a label explaining what to enter. Screen reader users hear "edit text" but don\'t know what information is expected.',
    whyItMatters: 'Screen reader users cannot fill out forms they can\'t understand. This directly blocks purchases, sign-ups, and contact form submissions — real revenue loss.',
    howToFix: 'Step 1: Find the form field on the page.\nStep 2: Add a visible label above or beside the field.\nStep 3: Connect the label to the field using the "for" attribute matching the field\'s "id".\nStep 4: In Shopify, edit the section/form and ensure every field has a visible label text.',
    estimatedEffort: '5 minutes per field',
    affectedUsers: 'Blind users, low-vision users, users with cognitive disabilities, voice control users',
    beforeAfter: {
      before: '<input type="email" id="email" placeholder="Email">',
      after: '<label for="email">Email Address</label>\n<input type="email" id="email" placeholder="you@example.com">',
      explanation: 'Add a visible <label> linked to the input field with the for attribute',
    },
  },
  'select-name': {
    title: 'Dropdown Missing Label',
    whatIsWrong: 'A dropdown menu (select box) does not have a label. Screen readers just say "combo box" without explaining what to choose.',
    whyItMatters: 'Without a label, users guessing what to select may make wrong choices — especially on product variant selectors (size, color).',
    howToFix: 'Step 1: Add a visible label before the dropdown.\nStep 2: Use descriptive text like "Size", "Color", "Quantity".\nStep 3: Connect the label to the select using for/id attributes.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Blind users, voice control users',
    beforeAfter: {
      before: '<select id="size">\n  <option>Small</option>\n  <option>Medium</option>\n</select>',
      after: '<label for="size">Size</label>\n<select id="size">\n  <option>Small</option>\n  <option>Medium</option>\n</select>',
      explanation: 'Add a label that tells users what the dropdown is for',
    },
  },
  'autocomplete-valid': {
    title: 'Form Field Has Invalid Autocomplete Value',
    whatIsWrong: 'A form field has an autocomplete attribute with an invalid or incorrect value. The browser can\'t auto-fill it correctly.',
    whyItMatters: 'Auto-fill helps all users check out faster. For users with motor disabilities, it\'s essential — typing is difficult and slow.',
    howToFix: 'Step 1: Check the field\'s purpose (email, phone, address, name, etc.).\nStep 2: Set the correct autocomplete value:\n  - Email: autocomplete="email"\n  - Phone: autocomplete="tel"\n  - Name: autocomplete="name"\n  - Address: autocomplete="street-address"\nStep 3: Save and test that auto-fill works.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Users with motor disabilities, all users (convenience)',
    beforeAfter: {
      before: '<input type="text" autocomplete="on">',
      after: '<input type="email" autocomplete="email">',
      explanation: 'Use the correct autocomplete token for the field type',
    },
  },

  // === Links & Buttons ===
  'link-name': {
    title: 'Link Has No Descriptive Text',
    whatIsWrong: 'A link on the page has no text or uses vague text like "Click here" or "Read more". Screen reader users navigate by link lists — "Click here" tells them nothing about where it goes.',
    whyItMatters: 'Screen reader users often browse a list of all links on the page. Hearing "Click here, Click here, Click here" five times gives zero useful information.',
    howToFix: 'Step 1: Find the link with vague or missing text.\nStep 2: Change the text to describe the destination clearly.\nStep 3: Examples of good vs. bad:\n  ✗ "Click here"\n  ✓ "View our summer collection"\n  ✗ "Read more"\n  ✓ "Read the full return policy"\nStep 4: For icon-only links, add aria-label describing the link.',
    estimatedEffort: '2 minutes per link',
    affectedUsers: 'Blind users, voice control users (who say link text to activate links)',
    beforeAfter: {
      before: '<a href="/collections">Click here</a>',
      after: '<a href="/collections">View our Summer Collection</a>',
      explanation: 'Replace vague "Click here" with descriptive text about the destination',
    },
  },
  'button-name': {
    title: 'Button Has No Label',
    whatIsWrong: 'A button does not have text or an aria-label that describes what it does. Screen readers just say "button" with no explanation.',
    whyItMatters: 'Imagine clicking a button labeled only "button" — you\'d have no idea what happens. That\'s the experience for screen reader users.',
    howToFix: 'Step 1: If the button has visible text, make sure it\'s descriptive (not just an icon).\nStep 2: For icon-only buttons (like a search icon, close X, hamburger menu):\n  - Add aria-label="Search" or aria-label="Close menu"\nStep 3: Make sure the label describes the action, not the icon.',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Blind users, voice control users',
    beforeAfter: {
      before: '<button><svg><!-- X icon --></svg></button>',
      after: '<button aria-label="Close menu"><svg><!-- X icon --></svg></button>',
      explanation: 'Add aria-label to icon-only buttons describing what they do',
    },
  },
  'input-button-name': {
    title: 'Submit Button Has No Label',
    whatIsWrong: 'A form submit button does not have visible text. Users can\'t tell what submitting this form will do.',
    whyItMatters: 'Users need to know what will happen when they submit — "Place Order" vs "Subscribe" vs "Delete Account" are very different actions.',
    howToFix: 'Step 1: Add a value attribute with descriptive text.\nStep 2: Use action words: "Place Order", "Subscribe", "Send Message".',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Blind users, all users',
    beforeAfter: {
      before: '<input type="submit">',
      after: '<input type="submit" value="Place Order">',
      explanation: 'Add a value attribute with clear action text',
    },
  },

  // === Headings & Structure ===
  'heading-order': {
    title: 'Headings Are Out of Order',
    whatIsWrong: 'The heading levels on the page skip levels — for example, jumping from H1 directly to H3 without an H2 in between. Think of it like a book with missing chapter numbers.',
    whyItMatters: 'Screen reader users use headings like a table of contents to navigate the page. Skipped levels make this navigation confusing and unreliable. 67% of screen reader users navigate by headings.',
    howToFix: 'Step 1: Think of headings like a book outline:\n  H1 = Book Title (only one per page)\n  H2 = Chapter titles\n  H3 = Sections within chapters\n  H4 = Sub-sections\nStep 2: In Shopify, edit the page/product section.\nStep 3: Use the text editor to set proper heading levels — don\'t skip from H1 to H3.\nStep 4: Make sure each heading accurately describes the section below it.',
    estimatedEffort: '15 minutes',
    affectedUsers: 'Blind users, users with cognitive disabilities, SEO (search engines also use heading structure)',
    beforeAfter: {
      before: '<h1>My Store</h1>\n<h3>Products</h3>  <!-- Skipped H2! -->\n<h4>T-Shirts</h4>',
      after: '<h1>My Store</h1>\n<h2>Products</h2>\n<h3>T-Shirts</h3>',
      explanation: 'Use headings in order: H1 → H2 → H3, never skip levels',
    },
  },
  'empty-heading': {
    title: 'Empty Heading Found',
    whatIsWrong: 'There is a heading element (H1-H6) on the page that has no text inside it. Screen readers announce "heading level 2" but then say nothing.',
    whyItMatters: 'Empty headings clutter the page outline and confuse screen reader users who expect useful section titles.',
    howToFix: 'Step 1: Find the empty heading on the page.\nStep 2: Either add meaningful text to it, or\nStep 3: Remove the empty heading entirely if it\'s not needed.',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Blind users using screen readers',
    beforeAfter: {
      before: '<h2></h2>  <!-- Empty heading -->',
      after: '<h2>Our Best Sellers</h2>',
      explanation: 'Add descriptive text or remove the empty heading',
    },
  },
  'page-has-heading-one': {
    title: 'Page Missing Main Heading (H1)',
    whatIsWrong: 'The page does not have a main heading (H1). This is the page\'s "title" for screen reader users.',
    whyItMatters: 'The H1 tells users what the page is about. Without it, screen reader users can\'t quickly understand the page purpose when they arrive.',
    howToFix: 'Step 1: Add an H1 heading at the top of the main content area.\nStep 2: Usually this should be the page title, product name, or collection name.\nStep 3: There should be exactly ONE H1 per page.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Blind users, SEO',
  },
  'p-as-heading': {
    title: 'Regular Text Styled as Heading',
    whatIsWrong: 'Text that looks like a heading (big, bold) is actually a regular paragraph with styling. It looks right visually but screen readers don\'t recognize it as a heading.',
    whyItMatters: 'Screen readers skip this when users navigate by headings, so they miss important section breaks.',
    howToFix: 'Step 1: Find the bold/large text that acts as a heading.\nStep 2: Change it from a <p> or <div> to a proper heading tag (H2, H3, etc.).\nStep 3: Apply CSS styling if needed to maintain the visual appearance.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Blind users using screen readers',
    beforeAfter: {
      before: '<p style="font-size:24px; font-weight:bold;">New Arrivals</p>',
      after: '<h2>New Arrivals</h2>',
      explanation: 'Use a real heading tag instead of styling a paragraph to look like one',
    },
  },

  // === Document ===
  'document-title': {
    title: 'Page Has No Title',
    whatIsWrong: 'The page does not have a title — that\'s the text shown in the browser tab. Screen readers read it first when a user opens the page.',
    whyItMatters: 'Screen readers announce the page title immediately. Without it, users don\'t know what page they just opened. It also hurts SEO rankings.',
    howToFix: 'Step 1: In Shopify admin, go to the page or product.\nStep 2: Scroll to the "Search engine listing" section.\nStep 3: Fill in the "Page title" (SEO title) field.\nStep 4: Make each page title unique and descriptive (e.g., "Summer Dresses – MyStore" not just "MyStore").',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Blind users, all users (browser tabs), SEO',
  },
  'html-has-lang': {
    title: 'Page Language Not Set',
    whatIsWrong: 'The page does not specify what language it is written in. Screen readers have to guess the language, often getting it wrong.',
    whyItMatters: 'Screen readers need the language to pronounce words correctly. An English page read in French sounds like gibberish.',
    howToFix: 'Step 1: Open your Shopify theme code (theme.liquid).\nStep 2: Find the <html> tag near the top.\nStep 3: Add lang="en" for English.\nStep 4: Save and test.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Blind users, screen reader users in any language',
    beforeAfter: {
      before: '<html>',
      after: '<html lang="en">',
      explanation: 'Add the lang attribute to tell screen readers which language to use',
    },
  },
  'html-lang-valid': {
    title: 'Page Language Code Invalid',
    whatIsWrong: 'The page specifies a language, but the code used is not a valid language code.',
    whyItMatters: 'Screen readers cannot determine the correct language, leading to mispronunciation of all text.',
    howToFix: 'Step 1: Check what language code is currently set.\nStep 2: Use a valid code: "en" for English, "es" for Spanish, "fr" for French, "de" for German.\nStep 3: Update the lang attribute on the <html> tag.',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Screen reader users',
  },
  'valid-lang': {
    title: 'Section Language Code Invalid',
    whatIsWrong: 'A section of the page specifies a language with an invalid code, so screen readers can\'t switch pronunciation.',
    whyItMatters: 'Screen readers may mispronounce that section of text, making it incomprehensible.',
    howToFix: 'Step 1: Find the element with the invalid lang attribute.\nStep 2: Fix the lang code to use a valid value.',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Screen reader users',
  },

  // === Navigation ===
  'bypass': {
    title: 'No Way to Skip Repeated Content',
    whatIsWrong: 'The page does not have a "Skip to content" link. Keyboard users must press Tab through the entire header and navigation menu on EVERY page before reaching the content.',
    whyItMatters: 'Imagine pressing Tab 30+ times just to get past the menu — on every single page. That\'s what keyboard and screen reader users face without a skip link.',
    howToFix: 'Step 1: Check if your Shopify theme already has a skip link (Tab at the top of any page — it should appear).\nStep 2: If missing, add as the first element in the <body>:\nStep 3: Add corresponding id to the main content area.\nStep 4: Style it to be visible only when focused.',
    estimatedEffort: '15 minutes',
    affectedUsers: 'Keyboard-only users, screen reader users, users with motor disabilities',
    beforeAfter: {
      before: '<body>\n  <header><!-- 30+ links here --></header>\n  <main>...',
      after: '<body>\n  <a href="#MainContent" class="skip-link">Skip to content</a>\n  <header><!-- 30+ links here --></header>\n  <main id="MainContent">...',
      explanation: 'Add a skip link as the first element so users can jump past the navigation',
    },
  },
  'skip-link': {
    title: 'Skip Link Target Missing',
    whatIsWrong: 'There is a "Skip to content" link, but the target it points to does not exist on the page. The skip link is broken.',
    whyItMatters: 'The skip link doesn\'t work, so keyboard users still have to tab through the entire navigation on every page.',
    howToFix: 'Step 1: Find the skip link and check what ID it points to (e.g., href="#MainContent").\nStep 2: Make sure the main content area has that same ID.\nStep 3: In Shopify, add id="MainContent" to the <main> element in your theme.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Keyboard-only users, screen reader users',
  },
  'frame-title': {
    title: 'Embedded Frame Missing Title',
    whatIsWrong: 'An iframe (embedded content like a video, map, or widget) does not have a title. Screen reader users can\'t tell what it is.',
    whyItMatters: 'Screen reader users navigate to iframes but hear just "frame" with no description of the content inside.',
    howToFix: 'Step 1: Find the <iframe> in the code.\nStep 2: Add a title attribute describing its content.\nStep 3: Be specific: "Product video", "Store location map", "Customer reviews".',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Blind users, screen reader users',
    beforeAfter: {
      before: '<iframe src="https://youtube.com/embed/..."></iframe>',
      after: '<iframe src="https://youtube.com/embed/..." title="Product demo video"></iframe>',
      explanation: 'Add a title attribute describing what the embedded content is',
    },
  },
  'tabindex': {
    title: 'Incorrect Tab Order',
    whatIsWrong: 'An element has a tabindex value greater than 0, which forces it into an unnatural tab order. Keyboard users will jump around the page unpredictably.',
    whyItMatters: 'Keyboard users expect to tab through elements in a logical visual order (left-to-right, top-to-bottom). Positive tabindex breaks this.',
    howToFix: 'Step 1: Find elements with tabindex > 0.\nStep 2: Remove the positive tabindex value.\nStep 3: If the element needs to be focusable, use tabindex="0" instead.\nStep 4: If it should NOT be focusable, use tabindex="-1".',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Keyboard-only users, screen reader users',
    beforeAfter: {
      before: '<button tabindex="5">Submit</button>',
      after: '<button tabindex="0">Submit</button>',
      explanation: 'Use tabindex="0" for natural order, never positive numbers',
    },
  },

  // === ARIA ===
  'aria-allowed-attr': {
    title: 'Incorrect ARIA Attribute Used',
    whatIsWrong: 'An ARIA attribute is used on an element where it is not allowed. This sends confusing signals to screen readers.',
    whyItMatters: 'This can confuse screen readers and cause them to announce incorrect information about the element.',
    howToFix: 'Step 1: Identify the element with the wrong ARIA attribute.\nStep 2: Remove the incorrect attribute.\nStep 3: Check the ARIA specification for which attributes are allowed on this element type.\nStep 4: A developer is typically needed for this fix.',
    estimatedEffort: 'Needs developer',
    affectedUsers: 'Screen reader users',
  },
  'aria-hidden-focus': {
    title: 'Hidden Element Can Still Receive Focus',
    whatIsWrong: 'An element is hidden from screen readers (aria-hidden="true") but keyboard users can still Tab to it. They reach an invisible element — very confusing.',
    whyItMatters: 'Keyboard users "disappear" from the visible page when they Tab to a hidden element. They can\'t see where they are.',
    howToFix: 'Step 1: Find the element with aria-hidden="true" that is focusable.\nStep 2: Either remove aria-hidden="true" (if users should see it), or\nStep 3: Add tabindex="-1" to prevent keyboard focus on hidden elements.\nStep 4: Make sure all focusable children also have tabindex="-1".',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Keyboard-only users, screen reader users',
    beforeAfter: {
      before: '<div aria-hidden="true">\n  <button>Hidden but focusable!</button>\n</div>',
      after: '<div aria-hidden="true">\n  <button tabindex="-1">Hidden and not focusable</button>\n</div>',
      explanation: 'Add tabindex="-1" to prevent focus on hidden elements',
    },
  },
  'aria-required-attr': {
    title: 'Missing Required ARIA Attribute',
    whatIsWrong: 'An element with an ARIA role is missing a required attribute. It\'s like having a checkbox without indicating if it\'s checked or not.',
    whyItMatters: 'Screen readers may not correctly convey the element\'s state or purpose, leading to confusion.',
    howToFix: 'Step 1: Check which ARIA role is being used.\nStep 2: Look up the required attributes for that role.\nStep 3: Add the missing attributes with appropriate values.\nStep 4: This typically requires a developer.',
    estimatedEffort: 'Needs developer',
    affectedUsers: 'Screen reader users',
  },
  'aria-required-children': {
    title: 'ARIA Element Missing Required Child',
    whatIsWrong: 'An element with an ARIA role does not contain the required child elements. Like a list without any list items.',
    whyItMatters: 'The component won\'t work correctly with screen readers and may cause errors.',
    howToFix: 'Step 1: Check which ARIA role is being used.\nStep 2: Add the required child elements with correct ARIA roles.\nStep 3: This requires a developer to fix.',
    estimatedEffort: 'Needs developer',
    affectedUsers: 'Screen reader users',
  },
  'aria-required-parent': {
    title: 'ARIA Element Missing Required Parent',
    whatIsWrong: 'An element with an ARIA role is not inside the required parent element. Like a list item floating outside of any list.',
    whyItMatters: 'Screen readers cannot correctly interpret the relationship between elements.',
    howToFix: 'Step 1: Wrap the element in the required parent element with the correct ARIA role.\nStep 2: This requires a developer.',
    estimatedEffort: 'Needs developer',
    affectedUsers: 'Screen reader users',
  },
  'aria-roles': {
    title: 'Invalid ARIA Role Used',
    whatIsWrong: 'An element uses an ARIA role value that doesn\'t exist. Screen readers don\'t know what type of element this is.',
    whyItMatters: 'Screen readers completely ignore invalid roles, so users miss important accessibility information.',
    howToFix: 'Step 1: Find the element with the invalid role.\nStep 2: Use a valid ARIA role value (button, navigation, dialog, etc.).\nStep 3: This requires a developer.',
    estimatedEffort: 'Needs developer',
    affectedUsers: 'Screen reader users',
  },
  'aria-valid-attr': {
    title: 'Invalid ARIA Attribute',
    whatIsWrong: 'An ARIA attribute name is misspelled or does not exist. The browser ignores it completely.',
    whyItMatters: 'The accessibility information you tried to add is completely lost.',
    howToFix: 'Step 1: Find the misspelled ARIA attribute.\nStep 2: Fix the spelling (e.g., "aria-lable" → "aria-label").\nStep 3: This requires a developer.',
    estimatedEffort: 'Needs developer',
    affectedUsers: 'Screen reader users',
    beforeAfter: {
      before: '<button aria-lable="Search">🔍</button>  <!-- Typo! -->',
      after: '<button aria-label="Search">🔍</button>',
      explanation: 'Fix the typo in the ARIA attribute name',
    },
  },
  'aria-valid-attr-value': {
    title: 'ARIA Attribute Has Wrong Value',
    whatIsWrong: 'An ARIA attribute has a value that is not valid for that attribute. Like setting aria-hidden="yes" instead of "true".',
    whyItMatters: 'Screen readers may misinterpret or ignore the accessibility information.',
    howToFix: 'Step 1: Check what value is currently set.\nStep 2: Fix it to use a valid value (e.g., "true"/"false" for boolean attributes).\nStep 3: This requires a developer.',
    estimatedEffort: 'Needs developer',
    affectedUsers: 'Screen reader users',
    beforeAfter: {
      before: '<div aria-hidden="yes">  <!-- Invalid value -->',
      after: '<div aria-hidden="true">',
      explanation: 'Use the correct value format for the ARIA attribute',
    },
  },
  'aria-input-field-name': {
    title: 'ARIA Input Field Missing Name',
    whatIsWrong: 'An input field with ARIA role does not have an accessible name. Screen readers can\'t tell users what to type.',
    whyItMatters: 'Screen reader users cannot fill in a field they can\'t identify.',
    howToFix: 'Step 1: Add an aria-label or aria-labelledby to the input field.\nStep 2: Make the label describe what information to enter.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Blind users, voice control users',
  },
  'aria-toggle-field-name': {
    title: 'Toggle Control Missing Name',
    whatIsWrong: 'A toggle control (checkbox, switch, radio button) does not have a name. Users don\'t know what they are toggling on or off.',
    whyItMatters: 'Imagine a light switch with no label — you\'d have no idea what it controls.',
    howToFix: 'Step 1: Add an aria-label or visible label to the toggle control.\nStep 2: Describe what the toggle controls (e.g., "Enable dark mode").',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Blind users, voice control users',
  },

  // === Tables ===
  'td-has-header': {
    title: 'Table Cell Missing Header',
    whatIsWrong: 'A table data cell is not associated with a header cell. Screen readers can\'t tell users which column/row a cell belongs to.',
    whyItMatters: 'In a large table, users need to know "this value is in the Price column" — without headers, data is meaningless.',
    howToFix: 'Step 1: Add header cells (<th>) to the first row and/or first column.\nStep 2: Add scope="col" for column headers, scope="row" for row headers.\nStep 3: This helps screen readers read "Product: Jacket, Price: $49" instead of just "$49".',
    estimatedEffort: '15 minutes',
    affectedUsers: 'Blind users, screen reader users',
    beforeAfter: {
      before: '<table>\n  <tr><td>Product</td><td>Price</td></tr>\n  <tr><td>Jacket</td><td>$49</td></tr>\n</table>',
      after: '<table>\n  <tr><th scope="col">Product</th><th scope="col">Price</th></tr>\n  <tr><td>Jacket</td><td>$49</td></tr>\n</table>',
      explanation: 'Use <th> with scope for header cells so screen readers can associate data with columns',
    },
  },
  'th-has-data-cells': {
    title: 'Table Header Has No Data',
    whatIsWrong: 'A table header cell doesn\'t have any associated data cells. The table structure is broken.',
    whyItMatters: 'This indicates a structural problem that confuses screen readers.',
    howToFix: 'Step 1: Check the table structure.\nStep 2: Make sure every header (<th>) has corresponding data cells.\nStep 3: Remove orphaned headers.',
    estimatedEffort: '15 minutes',
    affectedUsers: 'Blind users, screen reader users',
  },

  // === Lists ===
  'list': {
    title: 'List Structure Incorrect',
    whatIsWrong: 'A list element contains content that isn\'t a list item. The HTML structure is broken.',
    whyItMatters: 'Screen readers announce "list with 5 items" but the actual count may be wrong, confusing users.',
    howToFix: 'Step 1: Find the <ul> or <ol> element.\nStep 2: Make sure all direct children are <li> elements.\nStep 3: Move any non-list-item content outside the list or wrap it in <li>.',
    estimatedEffort: '10 minutes',
    affectedUsers: 'Screen reader users',
  },
  'listitem': {
    title: 'List Item Outside of List',
    whatIsWrong: 'A list item (<li>) is not inside a list (<ul> or <ol>). It\'s like a bullet point floating without a list.',
    whyItMatters: 'Screen readers may not announce it correctly.',
    howToFix: 'Step 1: Find the orphaned <li> element.\nStep 2: Wrap it (and related items) inside a <ul> or <ol>.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Screen reader users',
  },
  'definition-list': {
    title: 'Definition List Structure Incorrect',
    whatIsWrong: 'A definition list (<dl>) contains elements that aren\'t definition terms or descriptions.',
    whyItMatters: 'Screen readers cannot properly navigate the definition list.',
    howToFix: 'Step 1: Make sure <dl> only contains <dt> (term) and <dd> (description) elements.\nStep 2: Remove any other elements from inside the <dl>.',
    estimatedEffort: '10 minutes',
    affectedUsers: 'Screen reader users',
  },

  // === Duplicate IDs ===
  'duplicate-id': {
    title: 'Duplicate ID Found',
    whatIsWrong: 'Two or more elements on the page have the same ID. IDs must be unique — this causes labels, forms, and skip links to malfunction.',
    whyItMatters: 'Form labels may point to the wrong field. Skip links may jump to the wrong place. ARIA references break.',
    howToFix: 'Step 1: Search your code for the duplicate ID.\nStep 2: Give each element a unique ID.\nStep 3: This requires a developer to fix in the theme code.',
    estimatedEffort: 'Needs developer',
    affectedUsers: 'All users (forms may malfunction), screen reader users',
  },
  'duplicate-id-active': {
    title: 'Duplicate ID on Interactive Element',
    whatIsWrong: 'Two or more interactive elements (buttons, links, inputs) share the same ID. This causes form submissions and labels to fail.',
    whyItMatters: 'Clicking a label might focus the wrong field. Form data may be submitted incorrectly.',
    howToFix: 'Step 1: Find all elements sharing this ID.\nStep 2: Give each one a unique ID.\nStep 3: Update any labels or ARIA references to match.\nStep 4: This requires a developer.',
    estimatedEffort: 'Needs developer',
    affectedUsers: 'All users (forms may break), screen reader users',
  },
  'duplicate-id-aria': {
    title: 'Duplicate ID Used in ARIA',
    whatIsWrong: 'An ID referenced by ARIA attributes (like aria-labelledby) exists on multiple elements. Screen readers pick the wrong one.',
    whyItMatters: 'ARIA attributes may point to the wrong element, giving screen readers incorrect information.',
    howToFix: 'Step 1: Find the duplicate IDs referenced by ARIA.\nStep 2: Give each element a unique ID.\nStep 3: Update the ARIA references.\nStep 4: This requires a developer.',
    estimatedEffort: 'Needs developer',
    affectedUsers: 'Screen reader users',
  },

  // === Landmarks ===
  'landmark-one-main': {
    title: 'Page Missing Main Content Area',
    whatIsWrong: 'The page does not have a <main> landmark, or has multiple main areas. Screen readers can\'t jump directly to the content.',
    whyItMatters: 'Screen reader users press a shortcut to jump to the main content area. Without it, they have to manually navigate through the entire page.',
    howToFix: 'Step 1: Wrap the main content of the page in a <main> element.\nStep 2: There should be exactly ONE <main> per page.\nStep 3: Don\'t include header, footer, or sidebar in the <main>.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Screen reader users',
    beforeAfter: {
      before: '<div class="content"><!-- page content --></div>',
      after: '<main><!-- page content --></main>',
      explanation: 'Wrap the main content in a <main> element for screen reader navigation',
    },
  },
  'region': {
    title: 'Content Outside Landmark Region',
    whatIsWrong: 'Some page content is floating outside any landmark region. Screen readers may skip over it entirely.',
    whyItMatters: 'Screen reader users navigate by landmarks (header, nav, main, footer). Content outside landmarks may be missed.',
    howToFix: 'Step 1: Identify which content is outside a landmark.\nStep 2: Wrap it in an appropriate landmark: <header>, <nav>, <main>, <aside>, or <footer>.\nStep 3: Make sure all visible content is inside a landmark.',
    estimatedEffort: '15 minutes',
    affectedUsers: 'Screen reader users',
  },

  // === Media ===
  'video-caption': {
    title: 'Video Missing Captions',
    whatIsWrong: 'A video on the page does not have captions. Deaf users cannot understand the spoken content.',
    whyItMatters: 'About 15% of Americans have hearing difficulty. Captions are legally required under ADA for public-facing websites. They also help users in noisy environments.',
    howToFix: 'Step 1: If using YouTube: Go to YouTube Studio → Subtitles → Add language → Auto-generate or upload.\nStep 2: If using Vimeo: Go to video settings → Distribution → Subtitles → Upload .srt file.\nStep 3: For self-hosted videos: Add a <track> element with a .vtt caption file.\nStep 4: Always review auto-generated captions for accuracy.',
    estimatedEffort: '30 minutes per video',
    affectedUsers: 'Deaf users, hard-of-hearing users, users in noisy/quiet environments, non-native speakers',
  },

  // === Viewport / Text Resize ===
  'meta-viewport': {
    title: 'Page Prevents Zoom',
    whatIsWrong: 'The page blocks pinch-to-zoom on mobile devices. Users with low vision who need to zoom in are locked out.',
    whyItMatters: 'People with low vision need to zoom in to read text. Preventing zoom makes your site unusable for millions of users.',
    howToFix: 'Step 1: Open your theme code and find the viewport meta tag.\nStep 2: Remove "maximum-scale=1" and "user-scalable=no".\nStep 3: Keep width=device-width and initial-scale=1.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Low-vision users, elderly users, anyone who needs to zoom',
    beforeAfter: {
      before: '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">',
      after: '<meta name="viewport" content="width=device-width, initial-scale=1">',
      explanation: 'Remove maximum-scale and user-scalable=no to allow zooming',
    },
  },

  // === Timing ===
  'meta-refresh': {
    title: 'Page Auto-Refreshes',
    whatIsWrong: 'The page automatically refreshes or redirects after a delay. This can disorient users mid-task.',
    whyItMatters: 'Screen reader users may lose their place on the page. Users with cognitive disabilities need more time to read.',
    howToFix: 'Step 1: Remove the <meta http-equiv="refresh"> tag.\nStep 2: If redirect is needed, do it server-side or give users a manual link.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Screen reader users, users with cognitive disabilities',
  },

  // === Text Spacing ===
  'avoid-inline-spacing': {
    title: 'Inline Text Spacing Override',
    whatIsWrong: 'An element uses inline styles that prevent users from customizing text spacing. Users who need wider spacing for readability can\'t adjust it.',
    whyItMatters: 'People with dyslexia or low vision often need to adjust letter and word spacing to read comfortably.',
    howToFix: 'Step 1: Move inline spacing styles (letter-spacing, word-spacing, line-height) to a CSS file.\nStep 2: Use !important only if necessary, as it prevents user overrides.',
    estimatedEffort: '10 minutes',
    affectedUsers: 'Users with dyslexia, low-vision users',
  },

  // === Shopify-Specific ===
  'shopify-image-missing-alt': {
    title: 'Product Image Missing Description',
    whatIsWrong: 'A product image does not have alt text. Screen readers will completely skip this image — blind customers can\'t tell what product is shown.',
    whyItMatters: 'This is the #1 ADA complaint for ecommerce sites. Blind customers literally cannot shop your products without image descriptions.',
    howToFix: 'Step 1: Go to Shopify Admin → Products.\nStep 2: Click the product with the missing alt text.\nStep 3: Click on the image thumbnail.\nStep 4: In the "Alt text" field, describe the product: color, style, angle.\nStep 5: Example: "Women\'s blue denim jacket, front view, size M".\nStep 6: Click "Save".',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Blind customers, low-vision customers, SEO (Google reads alt text)',
  },
  'shopify-image-filename-alt': {
    title: 'Image Uses Filename as Description',
    whatIsWrong: 'An image\'s alt text is just the filename (like "IMG_0234.jpg" or "photo-1.png"). Screen readers will read this gibberish aloud.',
    whyItMatters: 'Hearing "IMG underscore zero two three four dot jpg" is worse than hearing nothing. It wastes time and frustrates users.',
    howToFix: 'Step 1: Go to Shopify Admin → find the image.\nStep 2: Replace the filename-based alt text with a real description.\nStep 3: Describe what the image actually shows.\nStep 4: Good example: "Leather crossbody bag in tan" instead of "bag_photo_3.jpg".',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Blind users, screen reader users',
  },
  'shopify-image-long-alt': {
    title: 'Image Description Too Long',
    whatIsWrong: 'An image has alt text that is very long (over 125 characters). Screen readers read the entire thing, making it tedious to navigate.',
    whyItMatters: 'Long alt text slows down screen reader users. They have to listen to the entire description before moving on.',
    howToFix: 'Step 1: Shorten the alt text to under 125 characters.\nStep 2: Describe only the essential visual content.\nStep 3: If more detail is needed, add it as regular text near the image, not in the alt text.',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Screen reader users',
  },
  'shopify-cart-button-disabled': {
    title: 'Cart Button Not Accessible When Disabled',
    whatIsWrong: 'The "Add to Cart" button is disabled (e.g., product is out of stock) but doesn\'t tell screen readers it\'s disabled. Users try to click a button that won\'t work.',
    whyItMatters: 'Blind users don\'t know the product is out of stock because the button doesn\'t communicate its disabled state.',
    howToFix: 'Step 1: When the button is disabled, add aria-disabled="true".\nStep 2: Add visible text explaining why (e.g., "Out of stock" or "Select a size first").\nStep 3: Keep the button in the DOM (don\'t remove it) so screen readers can still find and explain it.',
    estimatedEffort: '10 minutes',
    affectedUsers: 'Blind users, screen reader users',
    beforeAfter: {
      before: '<button disabled>Add to Cart</button>',
      after: '<button disabled aria-disabled="true">Sold Out</button>\n<p class="sr-only">This product is currently out of stock</p>',
      explanation: 'Add aria-disabled and explanatory text for screen readers',
    },
  },
  'shopify-no-nav-landmark': {
    title: 'Main Menu Not Marked as Navigation',
    whatIsWrong: 'The main menu is not wrapped in a <nav> element. Screen reader users can\'t find the menu using navigation shortcuts.',
    whyItMatters: 'Screen reader users press a key to jump to navigation sections. Without the <nav> landmark, they can\'t find the menu.',
    howToFix: 'Step 1: In your Shopify theme code, find the main menu HTML.\nStep 2: Wrap it in <nav aria-label="Main navigation">.\nStep 3: Save and test with a screen reader.\nStep 4: This may require a developer if you\'re not comfortable editing theme code.',
    estimatedEffort: 'Needs developer',
    affectedUsers: 'Blind users, screen reader users',
    beforeAfter: {
      before: '<div class="menu">\n  <ul><!-- menu items --></ul>\n</div>',
      after: '<nav aria-label="Main navigation">\n  <ul><!-- menu items --></ul>\n</nav>',
      explanation: 'Wrap the menu in a <nav> element with a descriptive aria-label',
    },
  },
  'shopify-nav-no-label': {
    title: 'Navigation Missing Label',
    whatIsWrong: 'The navigation element does not have a label. When there are multiple <nav> elements (main menu, footer menu), screen readers can\'t distinguish them.',
    whyItMatters: 'Users hear "navigation" multiple times but can\'t tell which is the main menu vs. the footer links.',
    howToFix: 'Step 1: Add aria-label to each navigation element.\nStep 2: Use descriptive names:\n  - "Main navigation" for the main menu\n  - "Footer navigation" for footer links\n  - "Breadcrumb" for breadcrumbs',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Screen reader users',
  },
  'shopify-dropdown-no-aria': {
    title: 'Dropdown Menu Not Accessible',
    whatIsWrong: 'A dropdown menu trigger does not have ARIA attributes. Screen reader users don\'t know clicking it opens a submenu.',
    whyItMatters: 'Screen reader users may miss entire sections of your navigation if they don\'t know dropdowns exist.',
    howToFix: 'Step 1: Add aria-haspopup="true" to the dropdown trigger.\nStep 2: Add aria-expanded="false" (changes to "true" when open).\nStep 3: Update aria-expanded with JavaScript when the menu opens/closes.',
    estimatedEffort: '15 minutes',
    affectedUsers: 'Blind users, keyboard-only users',
    beforeAfter: {
      before: '<button class="dropdown-trigger">Shop</button>\n<ul class="dropdown hidden">...</ul>',
      after: '<button class="dropdown-trigger" aria-haspopup="true" aria-expanded="false">Shop</button>\n<ul class="dropdown hidden" role="menu">...</ul>',
      explanation: 'Add ARIA attributes so screen readers announce the dropdown behavior',
    },
  },
  'shopify-slider-no-pause': {
    title: 'Slideshow Has No Pause Button',
    whatIsWrong: 'An auto-playing slideshow or carousel does not have a pause button. Users cannot stop it from changing.',
    whyItMatters: 'Users with cognitive disabilities find auto-playing content distracting. Users with motor disabilities may need more time to click. ADA requires a pause control for any auto-playing content.',
    howToFix: 'Step 1: In Shopify theme settings, look for a "Pause slideshow" or "Auto-play" toggle.\nStep 2: If no built-in option exists, ask your developer to add a visible ⏸ Pause / ▶ Play button.\nStep 3: The button should be visible and keyboard-accessible.\nStep 4: When paused, the slideshow should not advance.',
    estimatedEffort: '15-30 minutes',
    affectedUsers: 'Users with cognitive disabilities, users with motor disabilities, users with vestibular disorders',
  },
  'shopify-slider-no-aria': {
    title: 'Slideshow Missing Screen Reader Labels',
    whatIsWrong: 'A slideshow or carousel does not have ARIA attributes. Screen reader users don\'t know they\'re in a slideshow or how to navigate between slides.',
    whyItMatters: 'Without ARIA, the slideshow appears as random content blocks. Users can\'t navigate slides or understand the structure.',
    howToFix: 'Step 1: Add role="region" and aria-label="Product slideshow" to the carousel container.\nStep 2: Add aria-label to slide navigation buttons (e.g., "Go to slide 1").\nStep 3: Use aria-live="polite" so screen readers announce slide changes.',
    estimatedEffort: '15 minutes',
    affectedUsers: 'Blind users, screen reader users',
  },
  'shopify-third-party-widget': {
    title: 'Third-Party Widget May Have Issues',
    whatIsWrong: 'A third-party widget was detected on this page (like a chat widget, review app, or popup). These often have their own accessibility problems that you cannot directly fix.',
    whyItMatters: 'Third-party chat widgets, review apps, and popups are a common source of ADA lawsuits for Shopify stores. You are responsible even though you didn\'t build them.',
    howToFix: 'Step 1: Identify which third-party app is causing issues.\nStep 2: Contact the app developer/vendor and ask about their VPAT or accessibility compliance.\nStep 3: Request an accessible version or accessibility fixes.\nStep 4: If they can\'t provide one, consider switching to an accessible alternative.\nStep 5: Document your communications — it shows good faith effort.',
    estimatedEffort: 'Varies',
    affectedUsers: 'All users with disabilities, legal compliance risk',
  },
  'shopify-iframe-no-title': {
    title: 'Embedded Widget Missing Title',
    whatIsWrong: 'An embedded widget (iframe) doesn\'t have a title. Screen readers just say "frame" without describing what\'s inside.',
    whyItMatters: 'Screen reader users can\'t decide whether to enter the frame without knowing what it contains.',
    howToFix: 'Step 1: Find the iframe in your code.\nStep 2: Add a descriptive title attribute.\nStep 3: Examples: title="Customer reviews", title="Live chat", title="Instagram feed".',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Screen reader users',
  },
  'shopify-no-skip-link': {
    title: 'No "Skip to Content" Link',
    whatIsWrong: 'The page does not have a "Skip to content" link. Keyboard users must Tab through the entire header and navigation on every page visit.',
    whyItMatters: 'On a typical Shopify store, the header has 20-40+ focusable elements. Tabbing through all of them on every page is exhausting for keyboard users.',
    howToFix: 'Step 1: Check if your theme has a skip link by pressing Tab on any page — a "Skip to content" link should appear at the top.\nStep 2: If missing, add this as the first element inside <body>:\nStep 3: <a href="#MainContent" class="skip-link">Skip to content</a>\nStep 4: Make sure <main id="MainContent"> exists in your theme.\nStep 5: Style it to be hidden until focused.',
    estimatedEffort: '10 minutes',
    affectedUsers: 'Keyboard-only users, screen reader users, users with motor disabilities',
  },
  'shopify-focus-hidden': {
    title: 'Focus Outlines Are Hidden',
    whatIsWrong: 'Interactive elements (links, buttons, inputs) have their focus outline removed by CSS. Keyboard users can\'t see where they are on the page when pressing Tab.',
    whyItMatters: 'Keyboard users are essentially flying blind. They press Tab but can\'t see which element is currently selected. It\'s like using a mouse with an invisible cursor.',
    howToFix: 'Step 1: Search your CSS for "outline: none" or "outline: 0" on interactive elements.\nStep 2: Remove those rules.\nStep 3: If the default browser outline looks bad, replace it with a custom focus style:\n  button:focus-visible { outline: 2px solid #4F46E5; outline-offset: 2px; }\nStep 4: Never remove outlines without providing a visible alternative.',
    estimatedEffort: '30 minutes',
    affectedUsers: 'Keyboard-only users, users with motor disabilities',
    beforeAfter: {
      before: 'button:focus { outline: none; }  /* BAD — hides focus! */',
      after: 'button:focus-visible {\n  outline: 2px solid #4F46E5;\n  outline-offset: 2px;\n}',
      explanation: 'Replace outline:none with a visible custom focus style using :focus-visible',
    },
  },

  // === Heading & Structure (Shopify-specific deep checks) ===
  'shopify-multiple-h1': {
    title: 'Multiple H1 Headings on Page',
    whatIsWrong: 'This page has more than one H1 heading. Each page should have exactly ONE H1, which is the main title. Multiple H1s confuse the page outline.',
    whyItMatters: '67% of screen reader users navigate by headings. Multiple H1s make the page structure confusing — it\'s like a book with two titles. Search engines are also confused by multiple H1s.',
    howToFix: 'Step 1: Identify which H1 is the true page title (usually the product name or page name).\nStep 2: Keep that one as H1.\nStep 3: Change all other H1s to H2 or the appropriate lower level.\nStep 4: In Shopify, check theme sections — the store name and product title may both be H1.',
    estimatedEffort: '10 minutes',
    affectedUsers: 'Blind users, screen reader users, SEO',
    beforeAfter: {
      before: '<h1>My Store</h1>\n<h1>Summer Collection</h1>  <!-- Two H1s! -->',
      after: '<h1>Summer Collection</h1>  <!-- Only one H1 -->\n<!-- Store name is in the logo/header, not an H1 -->',
      explanation: 'Keep only one H1 per page — the page\'s main title',
    },
  },
  'shopify-missing-h1': {
    title: 'Page Has No H1 Heading',
    whatIsWrong: 'This page doesn\'t have an H1 heading at all. The H1 is the most important heading — it tells users and screen readers what the page is about.',
    whyItMatters: 'Screen reader users expect an H1 as the page\'s main title. Without it, they can\'t quickly understand the page\'s purpose. It also hurts SEO.',
    howToFix: 'Step 1: Decide what the main title of this page should be (product name, collection name, page name).\nStep 2: Add an H1 heading at the top of the main content.\nStep 3: In Shopify, check if the theme hides the H1 or uses a different tag.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Blind users, screen reader users, SEO',
  },
  'shopify-heading-skip': {
    title: 'Heading Level Skipped',
    whatIsWrong: 'The heading levels on this page jump and skip levels (e.g., H2 directly to H4). Screen readers use these levels like a table of contents — skipping levels breaks the outline.',
    whyItMatters: 'It\'s like a book that goes: Chapter 1, Chapter 2, then suddenly "Section 4.1" with no Chapter 3 or Section 4. Users lose their place and miss content.',
    howToFix: 'Step 1: Think of headings as a nested outline:\n  H1 → H2 → H3 → H4 (always in order)\nStep 2: Never skip a level (don\'t go H2 → H4).\nStep 3: Find the heading that skips a level and change it to the correct level.\nStep 4: In Shopify, edit the section and adjust the heading level in the text editor.',
    estimatedEffort: '10 minutes',
    affectedUsers: 'Blind users, screen reader users, users with cognitive disabilities',
    beforeAfter: {
      before: '<h2>Products</h2>\n<h4>T-Shirts</h4>  <!-- Skipped H3! -->',
      after: '<h2>Products</h2>\n<h3>T-Shirts</h3>  <!-- Correct: H2 → H3 -->',
      explanation: 'Heading levels must go in order — never skip from H2 to H4',
    },
  },
  'shopify-empty-heading': {
    title: 'Empty Heading Found',
    whatIsWrong: 'A heading element has no text inside it. Screen readers announce "heading level X" but then say nothing — confusing and useless.',
    whyItMatters: 'Empty headings clutter the page outline that screen reader users rely on. It\'s like an empty chapter in a book — users tab to it expecting content.',
    howToFix: 'Step 1: Find the empty heading on the page.\nStep 2: Either add meaningful section title text, OR\nStep 3: Remove the empty heading tag entirely if it\'s not needed.\nStep 4: In Shopify, check if the heading is in a section that has an empty title field.',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Screen reader users',
    beforeAfter: {
      before: '<h2></h2>  <!-- Empty heading! -->',
      after: '<h2>Our Best Sellers</h2>',
      explanation: 'Either add descriptive text or remove the empty heading',
    },
  },
  'shopify-long-heading': {
    title: 'Heading Text Too Long',
    whatIsWrong: 'A heading has extremely long text. Headings should be brief section titles (like a book chapter name), not full paragraphs.',
    whyItMatters: 'Screen readers read the entire heading when users navigate by headings. Long headings slow navigation and are hard to scan.',
    howToFix: 'Step 1: Shorten the heading to a concise section title (under 80 characters).\nStep 2: Move the detailed text to a paragraph below the heading.\nStep 3: Think of the heading as a label, not a description.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Screen reader users, users with cognitive disabilities',
    beforeAfter: {
      before: '<h2>Check out our amazing new summer collection with over 200 products including dresses, shirts, and accessories for the whole family at great prices</h2>',
      after: '<h2>Summer Collection</h2>\n<p>Over 200 products including dresses, shirts, and accessories for the whole family at great prices.</p>',
      explanation: 'Keep headings short — move details to a paragraph below',
    },
  },
  'shopify-heading-aria-hidden': {
    title: 'Heading Hidden from Screen Readers',
    whatIsWrong: 'A heading is visible on the page but has aria-hidden="true", which hides it from screen readers. Sighted users see this section heading but blind users don\'t.',
    whyItMatters: 'Screen reader users miss an important structural cue. They can\'t find this section using heading navigation.',
    howToFix: 'Step 1: Remove aria-hidden="true" from this heading.\nStep 2: If the heading should genuinely be hidden from everyone, use display:none or visibility:hidden instead.\nStep 3: Headings should almost never have aria-hidden.',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Blind users, screen reader users',
    beforeAfter: {
      before: '<h2 aria-hidden="true">Customer Reviews</h2>  <!-- Hidden from screen readers! -->',
      after: '<h2>Customer Reviews</h2>  <!-- Now visible to everyone -->',
      explanation: 'Remove aria-hidden="true" so screen readers can find this heading',
    },
  },
  'shopify-fake-heading': {
    title: 'Text Looks Like a Heading But Isn\'t One',
    whatIsWrong: 'Text on the page is styled to look like a heading (large, bold) but uses a <p> or <div> instead of a proper heading tag (H2, H3, etc.). Screen readers don\'t recognize it as a heading.',
    whyItMatters: 'Screen reader users navigate by headings — they literally press a key to jump between headings. Fake headings are invisible to this navigation, so users miss entire sections.',
    howToFix: 'Step 1: Find the bold/large text that acts as a section title.\nStep 2: Change the tag from <p> or <div> to the appropriate heading level (H2, H3, etc.).\nStep 3: Keep any CSS styling if needed to maintain the visual appearance.\nStep 4: In Shopify, use the heading option in the text editor instead of just bolding text.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Blind users, screen reader users',
    beforeAfter: {
      before: '<p style="font-size: 24px; font-weight: bold;">New Arrivals</p>',
      after: '<h2>New Arrivals</h2>',
      explanation: 'Use a real heading tag — don\'t just make text big and bold',
    },
  },
  'shopify-no-main-landmark': {
    title: 'Page Missing Main Content Area',
    whatIsWrong: 'The page doesn\'t have a <main> landmark. Screen reader users use landmarks to jump directly to the main content, skipping headers and navigation.',
    whyItMatters: 'Without a <main> landmark, screen reader users have to manually search for where the actual content starts. It\'s like a book without a table of contents.',
    howToFix: 'Step 1: Find where the main content begins in your theme code (after the header/navigation).\nStep 2: Wrap it in a <main> element.\nStep 3: There should be exactly one <main> per page.\nStep 4: In Shopify, check theme.liquid — the main content area should be wrapped in <main>.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Screen reader users',
    beforeAfter: {
      before: '<div class="page-content"><!-- products, text, etc. --></div>',
      after: '<main class="page-content"><!-- products, text, etc. --></main>',
      explanation: 'Wrap main content in a <main> element for screen reader navigation',
    },
  },
  'shopify-multiple-main': {
    title: 'Multiple Main Content Areas',
    whatIsWrong: 'The page has more than one <main> landmark. There should be exactly one, marking the primary content.',
    whyItMatters: 'Screen readers don\'t know which <main> area is the real one. Users may jump to the wrong section.',
    howToFix: 'Step 1: Find all <main> elements in your theme.\nStep 2: Keep only one — the one wrapping the actual primary content.\nStep 3: Change the others to <section> or <div>.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Screen reader users',
  },
  'shopify-no-header-landmark': {
    title: 'Page Missing Header Landmark',
    whatIsWrong: 'The page doesn\'t have a <header> landmark. Screen reader users use this to find the site header, logo, and main navigation.',
    whyItMatters: 'Screen reader users navigate by landmarks. Without a <header>, they can\'t quickly find the site navigation.',
    howToFix: 'Step 1: Wrap the site header area (logo, navigation, search) in a <header> element.\nStep 2: In Shopify, check theme.liquid — the header section should use <header> not <div>.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Screen reader users',
    beforeAfter: {
      before: '<div class="site-header"><!-- logo, nav --></div>',
      after: '<header class="site-header"><!-- logo, nav --></header>',
      explanation: 'Use <header> instead of <div> for the site header area',
    },
  },
  'shopify-no-footer-landmark': {
    title: 'Page Missing Footer Landmark',
    whatIsWrong: 'The page doesn\'t have a <footer> landmark. Screen reader users use this to quickly find footer links, contact info, and policies.',
    whyItMatters: 'Footer often contains critical links (Privacy Policy, Terms, Contact). Without a <footer> landmark, these are hard to find.',
    howToFix: 'Step 1: Wrap the footer area in a <footer> element.\nStep 2: In Shopify, check theme.liquid — the footer section should use <footer> not <div>.',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Screen reader users',
    beforeAfter: {
      before: '<div class="site-footer"><!-- footer links --></div>',
      after: '<footer class="site-footer"><!-- footer links --></footer>',
      explanation: 'Use <footer> instead of <div> for the site footer area',
    },
  },
  'shopify-nav-no-label-multi': {
    title: 'Navigation Areas Not Labeled',
    whatIsWrong: 'This page has multiple <nav> elements but some don\'t have labels. Screen reader users hear "navigation" multiple times and can\'t tell which is which.',
    whyItMatters: 'Imagine seeing three doors labeled "Door" — which one leads where? That\'s what unlabeled navigations feel like for screen reader users.',
    howToFix: 'Step 1: Add aria-label to each <nav> element.\nStep 2: Use descriptive labels:\n  - "Main navigation" for the main menu\n  - "Footer navigation" for footer links\n  - "Breadcrumb" for breadcrumbs\n  - "Product filters" for filter navigation',
    estimatedEffort: '5 minutes',
    affectedUsers: 'Screen reader users',
    beforeAfter: {
      before: '<nav><!-- main menu --></nav>\n<nav><!-- footer links --></nav>',
      after: '<nav aria-label="Main navigation"><!-- main menu --></nav>\n<nav aria-label="Footer navigation"><!-- footer links --></nav>',
      explanation: 'Add aria-label to distinguish multiple navigation areas',
    },
  },
  'shopify-layout-table': {
    title: 'Table Used for Layout Instead of Data',
    whatIsWrong: 'A <table> element appears to be used for page layout instead of displaying data. Screen readers announce row/column info, which is confusing for layout tables.',
    whyItMatters: 'Screen readers say things like "row 1 column 2" for every cell, which makes no sense when the table is just for layout.',
    howToFix: 'Step 1: If this table IS for layout, add role="presentation" to disable table semantics.\nStep 2: Better yet, replace the table with CSS flexbox or grid for layout.\nStep 3: If it IS a data table, add <th> headers and a <caption>.',
    estimatedEffort: '15 minutes',
    affectedUsers: 'Screen reader users',
    beforeAfter: {
      before: '<table>\n  <tr><td>Logo</td><td>Navigation</td></tr>\n</table>',
      after: '<table role="presentation">\n  <tr><td>Logo</td><td>Navigation</td></tr>\n</table>\n<!-- Or better: use CSS flexbox/grid instead -->',
      explanation: 'Add role="presentation" to layout tables, or replace with CSS layout',
    },
  },
  'shopify-table-no-caption': {
    title: 'Data Table Missing Caption',
    whatIsWrong: 'A data table has header cells but no <caption> describing what the table contains. Screen readers announce the table but users don\'t know what data to expect.',
    whyItMatters: 'Without a caption, screen reader users have to explore the entire table to figure out what it\'s about — like a chart without a title.',
    howToFix: 'Step 1: Add a <caption> element as the first child of the <table>.\nStep 2: Describe what the table contains (e.g., "Product sizes and prices", "Shipping rates by region").',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Screen reader users',
    beforeAfter: {
      before: '<table>\n  <tr><th>Size</th><th>Price</th></tr>\n  ...\n</table>',
      after: '<table>\n  <caption>Product sizes and prices</caption>\n  <tr><th>Size</th><th>Price</th></tr>\n  ...\n</table>',
      explanation: 'Add a <caption> element to describe the table\'s purpose',
    },
  },
  'shopify-content-outside-landmarks': {
    title: 'Content Outside Page Landmarks',
    whatIsWrong: 'Some visible content on the page is not inside any landmark region (<header>, <nav>, <main>, <footer>). Screen reader users who navigate by landmarks will miss it.',
    whyItMatters: 'Landmark navigation is the fastest way screen reader users browse a page. Content outside landmarks is effectively invisible to this method.',
    howToFix: 'Step 1: Identify which content is outside landmarks (use the "Landmarks" section in browser dev tools).\nStep 2: Wrap it in the appropriate landmark.\nStep 3: Most content should be in <main>. Announcements/banners can be in <aside> or a region with aria-label.',
    estimatedEffort: '15 minutes',
    affectedUsers: 'Screen reader users',
  },
  'shopify-no-lang': {
    title: 'Page Language Not Set',
    whatIsWrong: 'The <html> element does not have a lang attribute. Screen readers cannot determine what language to use for pronunciation.',
    whyItMatters: 'An English page without lang="en" may be read with the wrong accent or language engine. All text becomes hard to understand.',
    howToFix: 'Step 1: Open theme.liquid in your Shopify theme editor.\nStep 2: Find the <html> tag.\nStep 3: Add lang="en" for English (or the appropriate language code).\nStep 4: Save and verify.',
    estimatedEffort: '2 minutes',
    affectedUsers: 'All screen reader users',
    beforeAfter: {
      before: '<html>',
      after: '<html lang="en">',
      explanation: 'Add lang="en" to tell screen readers the page is in English',
    },
  },
  'shopify-no-title': {
    title: 'Page Has No Title',
    whatIsWrong: 'The page doesn\'t have a <title>. This is the text shown in the browser tab and the first thing screen readers announce.',
    whyItMatters: 'Screen readers announce the page title immediately when users arrive. Without it, they have no idea what page they\'re on.',
    howToFix: 'Step 1: In Shopify admin, go to the page or product.\nStep 2: Fill in the "SEO title" field under "Search engine listing".\nStep 3: Make each title unique and descriptive.',
    estimatedEffort: '2 minutes',
    affectedUsers: 'Screen reader users, all users (browser tabs), SEO',
  },
  'shopify-block-in-link': {
    title: 'Link Contains Block Elements',
    whatIsWrong: 'A link (<a>) wraps around block-level elements like divs or headings. This creates invalid HTML that some screen readers handle inconsistently.',
    whyItMatters: 'Screen readers may announce the link multiple times, or miss content inside it entirely.',
    howToFix: 'Step 1: Restructure so block elements are outside the link.\nStep 2: Or use a single link that wraps only inline content.\nStep 3: For product cards, consider using a clickable card pattern with proper ARIA.',
    estimatedEffort: '15 minutes',
    affectedUsers: 'Screen reader users',
  },
  'shopify-nested-interactive': {
    title: 'Interactive Elements Nested Inside Each Other',
    whatIsWrong: 'A button or link is nested inside another button or link. This is invalid HTML and creates confusing behavior for keyboard and screen reader users.',
    whyItMatters: 'Keyboard users can\'t determine which element will activate. Screen readers announce conflicting interactive roles.',
    howToFix: 'Step 1: Separate the nested interactive elements so each stands on its own.\nStep 2: Use ARIA attributes if you need a complex interactive pattern.\nStep 3: This requires a developer to restructure the HTML.',
    estimatedEffort: 'Needs developer',
    affectedUsers: 'Keyboard users, screen reader users',
  },
  'shopify-b-not-strong': {
    title: 'Using <b> Instead of <strong> for Bold Text',
    whatIsWrong: 'The page uses <b> tags for bold text instead of <strong>. While <b> is just visual, <strong> tells screen readers the text is important.',
    whyItMatters: 'Screen readers can emphasize <strong> text to convey importance. <b> provides no semantic meaning.',
    howToFix: 'Step 1: Replace <b> with <strong> for text that is genuinely important.\nStep 2: If the bold is purely visual (decorative), keep <b> or use CSS font-weight instead.',
    estimatedEffort: '10 minutes',
    affectedUsers: 'Screen reader users',
    beforeAfter: {
      before: '<b>Free shipping on orders over $50!</b>',
      after: '<strong>Free shipping on orders over $50!</strong>',
      explanation: 'Use <strong> for important text — screen readers can emphasize it',
    },
  },
};

/**
 * Get plain-language info for a violation.
 * Falls back to a generic description if no specific mapping exists.
 */
function getPlainLanguage(violation) {
  // Try matching by rule IDs
  for (const ruleId of (violation.technical?.ruleIds || [violation.ruleId || ''])) {
    if (PLAIN_LANGUAGE_MAP[ruleId]) {
      return { ...PLAIN_LANGUAGE_MAP[ruleId] };
    }
  }

  // Try matching by WCAG criterion
  const criterionMappings = {
    '1.1.1': PLAIN_LANGUAGE_MAP['image-alt'],
    '1.4.3': PLAIN_LANGUAGE_MAP['color-contrast'],
    '1.4.6': PLAIN_LANGUAGE_MAP['color-contrast-enhanced'],
    '1.3.1': PLAIN_LANGUAGE_MAP['label'],
    '2.4.4': PLAIN_LANGUAGE_MAP['link-name'],
    '2.4.2': PLAIN_LANGUAGE_MAP['document-title'],
    '3.1.1': PLAIN_LANGUAGE_MAP['html-has-lang'],
    '4.1.2': PLAIN_LANGUAGE_MAP['aria-roles'],
    '4.1.1': PLAIN_LANGUAGE_MAP['duplicate-id'],
  };

  if (violation.wcagCriterion && criterionMappings[violation.wcagCriterion]) {
    return { ...criterionMappings[violation.wcagCriterion] };
  }

  // Generic fallback with better text
  const message = violation.technical?.messages?.[0]?.message || 'An accessibility issue was found on this page.';
  return {
    title: 'Accessibility Issue Found',
    whatIsWrong: message,
    whyItMatters: 'This issue may make the site harder to use for people with disabilities and could pose an ADA compliance risk. Even if it seems minor, addressing it improves the experience for all users.',
    howToFix: 'Step 1: Review the technical details below to understand the specific issue.\nStep 2: Consult with your developer or accessibility specialist.\nStep 3: Test the fix with a screen reader or keyboard navigation.',
    estimatedEffort: 'Varies',
    affectedUsers: 'Users with disabilities',
  };
}

/**
 * Enrich all violations with plain-language descriptions.
 */
function enrichWithPlainLanguage(violations) {
  return violations.map(violation => ({
    ...violation,
    plainLanguage: getPlainLanguage(violation),
  }));
}

module.exports = { getPlainLanguage, enrichWithPlainLanguage, PLAIN_LANGUAGE_MAP };
