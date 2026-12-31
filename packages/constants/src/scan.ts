/** biome-ignore-all lint/style/useNamedCaptureGroup: unnecessary */
import { ERRORS_HTTP, type ErrorHttp } from './errors'
import { SUCCESS_HTTP, type SuccessHttp } from './success'

const REGEX_HSTS_MAX_AGE = /max-age\s*=\s*(\d+)/iu
const REGEX_WHITESPACE = /\s+/gu

export function hasUnsafeInlineOrWildcard(sources: string[] | undefined): boolean {
  if (!sources || sources.length === 0) {
    return false
  }
  return sources.some(src => src === '*' || src === "'unsafe-inline'" || src === "'unsafe-eval'")
}

export function parseCspDirectives(cspValue: string): Map<string, string[]> {
  const map = new Map<string, string[]>()
  const parts = cspValue
    .split(';')
    .map(part => part.trim())
    .filter(Boolean)

  for (const part of parts) {
    const tokens = part.split(REGEX_WHITESPACE).filter(Boolean)
    if (tokens.length === 0) {
      continue
    }
    const directive = tokens[0]?.toLowerCase()
    const sources = tokens.slice(1).map(s => s.toLowerCase())
    if (directive) {
      map.set(directive, sources)
    }
  }

  return map
}

export const MAX_ERROR_ENTRIES = 30
export const MAX_INLINE_STYLES = 50
export const MAX_OBSOLETE_ELEMENTS = 30

export const OBSOLETE_HTML_ELEMENTS = [
  {
    tag: 'acronym',
    alternativeTag: 'abbr',
    description:
      'Defines an acronym. Use the abbr element to represent abbreviations and acronyms.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/acronym',
  },
  {
    tag: 'applet',
    alternativeTag: 'object',
    description:
      'Embeds a Java applet. Java applets are obsolete; use object or embed for embedded content.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/applet',
  },
  {
    tag: 'basefont',
    alternativeTag: 'CSS',
    description:
      'Defines the default font size, color, and typeface. Use CSS font properties instead.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/basefont',
  },
  {
    tag: 'bgsound',
    alternativeTag: 'audio',
    description: 'Plays background audio. Use the audio element for audio playback.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/bgsound',
  },
  {
    tag: 'big',
    alternativeTag: 'CSS',
    description: 'Displays text one font size larger. Use CSS font-size instead.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/big',
  },
  {
    tag: 'blink',
    alternativeTag: 'CSS',
    description:
      'Makes text blink. Use CSS animations if necessary, while avoiding distracting or inaccessible effects.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/blink',
  },
  {
    tag: 'center',
    alternativeTag: 'CSS',
    description:
      'Horizontally centers content. Use CSS text-align or layout properties such as flexbox and grid.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/center',
  },
  {
    tag: 'content',
    alternativeTag: 'slot',
    description:
      'An obsolete Shadow DOM insertion point. Use the slot element for content distribution in web components.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/content',
  },
  {
    tag: 'dir',
    alternativeTag: 'ul',
    description: 'Represents a directory listing. Use the ul element for unordered lists.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dir',
  },
  {
    tag: 'font',
    alternativeTag: 'CSS',
    description:
      'Defines text font size, color, and typeface. Use CSS font-family, font-size, and color instead.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/font',
  },
  {
    tag: 'frame',
    alternativeTag: 'iframe',
    description: 'Defines a frame within a frameset. Use iframe or modern page layouts instead.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/frame',
  },
  {
    tag: 'frameset',
    alternativeTag: 'CSS',
    description:
      'Defines a collection of frames. Use CSS layouts and iframe when embedding separate documents is necessary.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/frameset',
  },
  {
    tag: 'image',
    alternativeTag: 'img',
    description: 'An obsolete precursor to the img element. Use img to embed images.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/image',
  },
  {
    tag: 'isindex',
    alternativeTag: 'form',
    description:
      'Provides a single-line search input. Use a form containing an appropriate input element.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/isindex',
  },
  {
    tag: 'keygen',
    alternativeTag: 'Web Crypto API',
    description:
      'Generates key pairs for form submission. It is obsolete; use modern cryptographic APIs for appropriate use cases.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/keygen',
  },
  {
    tag: 'listing',
    alternativeTag: 'pre',
    description:
      'Displays preformatted text. Use pre, optionally combined with code, for source code or text formatting.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/listing',
  },
  {
    tag: 'marquee',
    alternativeTag: 'CSS',
    description:
      'Creates scrolling text or content. Use CSS animations if necessary, while considering accessibility.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/marquee',
  },
  {
    tag: 'menuitem',
    alternativeTag: 'JavaScript',
    description:
      'Defines a command within a menu. Use buttons and JavaScript to implement interactive menu commands.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/menuitem',
  },
  {
    tag: 'multicol',
    alternativeTag: 'CSS',
    description:
      'Creates a multi-column text layout. Use CSS multi-column layout properties instead.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/multicol',
  },
  {
    tag: 'nextid',
    alternativeTag: 'id',
    description:
      'An obsolete element used to generate identifiers. Use the id attribute with unique identifiers.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nextid',
  },
  {
    tag: 'nobr',
    alternativeTag: 'CSS',
    description: 'Prevents text from wrapping. Use CSS white-space: nowrap instead.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nobr',
  },
  {
    tag: 'noembed',
    alternativeTag: 'object',
    description:
      'Provides fallback content for embedded media. Use object with fallback content or other appropriate embedding mechanisms.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/noembed',
  },
  {
    tag: 'noframes',
    alternativeTag: 'iframe',
    description:
      'Provides fallback content for browsers that do not support frames. Use modern embedding and layout techniques instead.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/noframes',
  },
  {
    tag: 'param',
    alternativeTag: 'data',
    description:
      'Defines parameters for an object element. Use the data attribute or appropriate modern embedding APIs.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/param',
  },
  {
    tag: 'plaintext',
    alternativeTag: 'pre',
    description:
      'Treats all subsequent content as raw text. Use pre or code for displaying text, or serve content as text/plain.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/plaintext',
  },
  {
    tag: 'rb',
    alternativeTag: 'ruby',
    description:
      'Marks the base text of a ruby annotation. The ruby element can represent base text without rb.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/rb',
  },
  {
    tag: 'rtc',
    alternativeTag: 'rt',
    description: 'Defines semantic annotations for ruby text. Use rt for ruby annotations.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/rtc',
  },
  {
    tag: 'shadow',
    alternativeTag: 'slot',
    description:
      'An obsolete Shadow DOM insertion point. Use slot for content distribution in web components.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/shadow',
  },
  {
    tag: 'spacer',
    alternativeTag: 'CSS',
    description:
      'Creates empty space within a document. Use CSS margin, padding, gap, or other spacing properties instead.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/spacer',
  },
  {
    tag: 'strike',
    alternativeTag: 's',
    description:
      'Displays strikethrough text. Use s for content that is no longer accurate or relevant, or del for deleted content.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/strike',
  },
  {
    tag: 'tt',
    alternativeTag: 'code',
    description:
      'Displays text in a teletype-style monospace font. Use code, kbd, samp, or CSS depending on the semantic meaning.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tt',
  },
  {
    tag: 'xmp',
    alternativeTag: 'pre',
    description:
      'Displays raw text without parsing HTML. Use pre and code for code snippets, escaping HTML characters as needed.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/xmp',
  },
] as const

export const FLOW_CONTENT_RESTRICTED = [
  'address',
  'article',
  'aside',
  'blockquote',
  'details',
  'dialog',
  'div',
  'dl',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hgroup',
  'hr',
  'main',
  'menu',
  'nav',
  'ol',
  'p',
  'pre',
  'search',
  'section',
  'table',
  'ul',
].join(',')

export const INTERACTIVE_CONTENT = [
  'a[href]',
  'audio[controls]',
  'button',
  'details',
  'embed',
  'iframe',
  'img[usemap]',
  'input:not([type="hidden"])',
  'label',
  'select',
  'textarea',
  'video[controls]',
].join(',')

export const LABELABLE_ELEMENTS = [
  'button',
  'input',
  'meter',
  'output',
  'progress',
  'select',
  'textarea',
].join(',')

export const SCRIPT_SUPPORTING_ELEMENTS = 'script,template'

export const VOID_ELEMENTS = [
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
]

export const STRUCTURAL_HTML_CHECKS = [
  {
    id: 'nested-anchors',
    selector: 'a a',
    description: 'An anchor cannot contain another anchor element.',
  },
  {
    id: 'interactive-content-in-anchor',
    selector: `a :is(${INTERACTIVE_CONTENT})`,
    description: 'An anchor cannot contain interactive content descendants.',
  },
  {
    id: 'tabindex-in-anchor',
    selector: 'a [tabindex]',
    description: 'An anchor cannot contain descendants with a tabindex attribute.',
  },

  {
    id: 'interactive-content-in-button',
    selector: `button :is(${INTERACTIVE_CONTENT})`,
    description: 'A button cannot contain interactive content descendants.',
  },
  {
    id: 'tabindex-in-button',
    selector: 'button [tabindex]',
    description: 'A button cannot contain descendants with a tabindex attribute.',
  },

  {
    id: 'nested-labels',
    selector: 'label label',
    description: 'A label cannot contain another label.',
  },
  {
    id: 'multiple-labelable-descendants',
    selector: 'label',
    customCheck: 'labelable-descendant-count',
    description:
      'A label cannot contain multiple labelable descendants other than its labeled control.',
  },

  {
    id: 'nested-forms',
    selector: 'form form',
    description: 'A form cannot contain another form.',
  },

  {
    id: 'nested-paragraphs',
    selector: 'p p',
    description: 'A paragraph cannot contain another paragraph.',
  },
  {
    id: 'block-content-in-paragraph',
    selector: `p :is(${FLOW_CONTENT_RESTRICTED})`,
    description: 'A paragraph accepts phrasing content, not flow-only elements.',
  },
  {
    id: 'block-content-in-headings',
    selector: `h1 :is(${FLOW_CONTENT_RESTRICTED}), h2 :is(${FLOW_CONTENT_RESTRICTED}), h3 :is(${FLOW_CONTENT_RESTRICTED}), h4 :is(${FLOW_CONTENT_RESTRICTED}), h5 :is(${FLOW_CONTENT_RESTRICTED}), h6 :is(${FLOW_CONTENT_RESTRICTED})`,
    description: 'Heading elements accept phrasing content, not flow-only elements.',
  },

  {
    id: 'heading-inside-heading',
    selector:
      'h1 h1, h1 h2, h1 h3, h1 h4, h1 h5, h1 h6, h2 h1, h2 h2, h2 h3, h2 h4, h2 h5, h2 h6, h3 h1, h3 h2, h3 h3, h3 h4, h3 h5, h3 h6, h4 h1, h4 h2, h4 h3, h4 h4, h4 h5, h4 h6, h5 h1, h5 h2, h5 h3, h5 h4, h5 h5, h5 h6, h6 h1, h6 h2, h6 h3, h6 h4, h6 h5, h6 h6',
    description: 'A heading cannot contain another heading.',
  },

  {
    id: 'nested-address-elements',
    selector: 'address address',
    description: 'An address element cannot contain another address.',
  },
  {
    id: 'restricted-content-in-address',
    selector: 'address :is(article,aside,nav,section,header,footer,h1,h2,h3,h4,h5,h6,hgroup)',
    description: 'An address cannot contain sectioning, heading, header, or footer content.',
  },

  {
    id: 'restricted-header-footer-nesting',
    selector: '(address,header,footer) :is(header,footer)',
    description:
      'Header and footer elements cannot be descendants of address, header, or footer elements.',
  },

  {
    id: 'nested-main',
    selector: 'main main',
    description: 'A main element cannot contain another main element.',
  },
  {
    id: 'main-in-restricted-section',
    selector: 'article main, aside main, footer main, header main, nav main',
    description: 'A main element cannot be a descendant of article, aside, footer, header, or nav.',
  },

  {
    id: 'restricted-content-in-dt',
    selector: 'dt :is(article,aside,nav,section,header,footer,h1,h2,h3,h4,h5,h6,hgroup)',
    description: 'A description term cannot contain sectioning or heading content.',
  },

  {
    id: 'restricted-content-in-pre',
    selector: 'pre :is(img,object,big,small,sub,sup)',
    description: 'A pre element cannot contain img, object, big, small, sub, or sup descendants.',
  },

  {
    id: 'nested-meter',
    selector: 'meter meter',
    description: 'A meter cannot contain another meter.',
  },
  {
    id: 'nested-progress',
    selector: 'progress progress',
    description: 'A progress element cannot contain another progress.',
  },

  // --------------------------------------------------
  // 2. RESTRICTED DIRECT CHILDREN
  // --------------------------------------------------

  // UL / OL / MENU

  {
    id: 'invalid-ul-children',
    selector: `ul > :not(:is(li,${SCRIPT_SUPPORTING_ELEMENTS}))`,
    description: 'A ul can contain li elements and script-supporting elements only.',
  },
  {
    id: 'invalid-ol-children',
    selector: `ol > :not(:is(li,${SCRIPT_SUPPORTING_ELEMENTS}))`,
    description: 'An ol can contain li elements and script-supporting elements only.',
  },
  {
    id: 'invalid-menu-children',
    selector: `menu > :not(:is(li,${SCRIPT_SUPPORTING_ELEMENTS}))`,
    description: 'A menu can contain li elements and script-supporting elements only.',
  },

  // DL

  {
    id: 'invalid-dl-children',
    selector: 'dl > :not(dt,dd,div,script,template)',
    description:
      'A dl can contain name-value groups using dt/dd, optionally wrapped in div, and script-supporting elements.',
  },
  {
    id: 'invalid-dl-group-children',
    selector: 'dl > div > :not(dt,dd,script,template)',
    description:
      'A div used as a dl group can contain dt, dd, and script-supporting elements only.',
  },
  {
    id: 'invalid-dl-group-sequence',
    selector: 'dl',
    customCheck: 'dl-name-value-groups',
    description:
      'Each description-list group must contain one or more dt elements followed by one or more dd elements.',
  },

  // TABLE

  {
    id: 'invalid-table-children',
    selector: 'table > :not(caption,colgroup,thead,tbody,tfoot,tr,script,template)',
    description:
      'A table can contain caption, colgroup, thead, tbody, tfoot, tr, and script-supporting elements only.',
  },
  {
    id: 'multiple-table-captions',
    selector: 'table > caption ~ caption',
    description: 'A table cannot contain multiple caption elements.',
  },
  {
    id: 'caption-not-first',
    selector: 'table > :not(caption,script,template) ~ caption',
    description: 'A table caption must be the first table element child.',
  },
  {
    id: 'multiple-table-heads',
    selector: 'table > thead ~ thead',
    description: 'A table cannot contain multiple thead elements.',
  },
  {
    id: 'multiple-table-feet',
    selector: 'table > tfoot ~ tfoot',
    description: 'A table cannot contain multiple tfoot elements.',
  },
  {
    id: 'colgroup-after-table-sections',
    selector: 'table > :is(thead,tbody,tr,tfoot) ~ colgroup',
    description: 'A colgroup must appear before table row groups.',
  },
  {
    id: 'thead-after-body',
    selector: 'table > :is(tbody,tr,tfoot) ~ thead',
    description: 'A thead must appear before the table body and footer.',
  },
  {
    id: 'tbody-after-tfoot',
    selector: 'table > tfoot ~ :is(tbody,tr)',
    description: 'Table body rows and row groups cannot follow tfoot.',
  },
  {
    id: 'mixed-direct-rows-and-tbody',
    selector: 'table > tbody ~ tr, table > tr ~ tbody',
    description:
      'A table must use either direct tr rows or tbody row groups, not mix both structures.',
  },

  {
    id: 'invalid-thead-children',
    selector: `thead > :not(:is(tr,${SCRIPT_SUPPORTING_ELEMENTS}))`,
    description: 'A thead can contain tr and script-supporting elements only.',
  },
  {
    id: 'invalid-tbody-children',
    selector: `tbody > :not(:is(tr,${SCRIPT_SUPPORTING_ELEMENTS}))`,
    description: 'A tbody can contain tr and script-supporting elements only.',
  },
  {
    id: 'invalid-tfoot-children',
    selector: `tfoot > :not(:is(tr,${SCRIPT_SUPPORTING_ELEMENTS}))`,
    description: 'A tfoot can contain tr and script-supporting elements only.',
  },
  {
    id: 'invalid-tr-children',
    selector: `tr > :not(:is(td,th,${SCRIPT_SUPPORTING_ELEMENTS}))`,
    description: 'A tr can contain td, th, and script-supporting elements only.',
  },

  // COLGROUP / COL

  {
    id: 'invalid-colgroup-children',
    selector: 'colgroup:not([span]) > :not(col,script,template)',
    description: 'A colgroup without span can contain col and script-supporting elements only.',
  },
  {
    id: 'colgroup-span-with-children',
    selector: 'colgroup[span] > *',
    description: 'A colgroup using span cannot also contain col elements.',
  },

  // PICTURE

  {
    id: 'invalid-picture-children',
    selector: 'picture > :not(source,img,script,template)',
    description:
      'A picture can contain source elements, one img, and script-supporting elements only.',
  },
  {
    id: 'picture-missing-img',
    selector: 'picture:not(:has(> img))',
    description: 'A picture requires an img element.',
  },
  {
    id: 'picture-multiple-images',
    selector: 'picture > img ~ img',
    description: 'A picture must contain exactly one img element.',
  },
  {
    id: 'picture-source-after-image',
    selector: 'picture > img ~ source',
    description: 'Picture source elements must appear before the img element.',
  },

  // MEDIA

  {
    id: 'source-outside-media-context',
    selector: 'source:not(picture > source,audio > source,video > source)',
    description: 'A source element must belong directly to picture, audio, or video.',
  },
  {
    id: 'track-outside-media',
    selector: 'track:not(audio > track,video > track)',
    description: 'A track element must belong directly to audio or video.',
  },
  {
    id: 'source-after-track-audio',
    selector: 'audio > track ~ source',
    description: 'Audio source elements must appear before track elements.',
  },
  {
    id: 'source-after-track-video',
    selector: 'video > track ~ source',
    description: 'Video source elements must appear before track elements.',
  },
  {
    id: 'source-with-src-audio',
    selector: 'audio[src] > source',
    description: 'An audio element with a src attribute cannot also contain source children.',
  },
  {
    id: 'source-with-src-video',
    selector: 'video[src] > source',
    description: 'A video element with a src attribute cannot also contain source children.',
  },

  // SELECT / OPTION / OPTGROUP

  {
    id: 'invalid-select-children',
    selector: 'select > :not(button,option,optgroup,hr,script,template,noscript,div)',
    description:
      'A select can contain its permitted button, option, optgroup, hr, div, and script-supporting content.',
  },
  {
    id: 'multiple-select-buttons',
    selector: 'select > button ~ button',
    description: 'A select cannot contain more than one customizable-select button.',
  },
  {
    id: 'select-button-not-first',
    selector: 'select > :not(button,script,template,noscript) ~ button',
    description: 'A customizable-select button must be the first element child.',
  },
  {
    id: 'selectedcontent-outside-select-button',
    selector: 'selectedcontent:not(select > button selectedcontent)',
    description: 'A selectedcontent element must be inside the first button child of a select.',
  },
  {
    id: 'multiple-selectedcontent',
    selector: 'select > button selectedcontent ~ selectedcontent',
    description: 'A customizable-select button must not contain multiple selectedcontent elements.',
  },

  {
    id: 'optgroup-outside-select',
    selector: 'optgroup:not(select optgroup)',
    description: 'An optgroup must be a descendant of select.',
  },
  {
    id: 'nested-optgroups',
    selector: 'optgroup optgroup',
    description: 'An optgroup cannot contain another optgroup.',
  },
  {
    id: 'invalid-optgroup-children',
    selector: 'optgroup > :not(legend,option,script,template,noscript,div)',
    description:
      'An optgroup can contain an optional legend, options, permitted div elements, and script-supporting elements.',
  },
  {
    id: 'multiple-optgroup-legends',
    selector: 'optgroup > legend ~ legend',
    description: 'An optgroup cannot contain multiple legend elements.',
  },
  {
    id: 'optgroup-legend-not-first',
    selector: 'optgroup > :not(legend,script,template,noscript) ~ legend',
    description: 'An optgroup legend must be its first element child.',
  },

  {
    id: 'option-outside-valid-parent',
    selector: 'option:not(select option,datalist option)',
    description: 'An option must be a descendant of select or datalist.',
  },
  {
    id: 'interactive-content-in-option',
    selector: `option :is(${INTERACTIVE_CONTENT},datalist,object,[tabindex])`,
    description:
      'An option cannot contain interactive content, datalist, object, or tabindex descendants.',
  },
  {
    id: 'option-with-label-and-value-has-children',
    selector: 'option[label][value] > *',
    description: 'An option with both label and value attributes must have no child elements.',
  },
  {
    id: 'datalist-option-has-element-children',
    selector: 'datalist option > *',
    description: 'An option inside datalist uses a text-only content model.',
  },
  {
    id: 'invalid-datalist-children',
    selector: 'datalist > :not(option,script,template)',
    description:
      'A datalist must contain phrasing content or option and script-supporting elements.',
  },

  // DETAILS / FIELDSET / FIGURE

  {
    id: 'summary-outside-details',
    selector: 'summary:not(details > summary)',
    description: 'A summary must be a direct child of details.',
  },
  {
    id: 'summary-not-first',
    selector: 'details > :not(summary,script,template) ~ summary',
    description: 'The summary must be the first element child of details.',
  },
  {
    id: 'multiple-details-summaries',
    selector: 'details > summary ~ summary',
    description: 'A details element cannot contain multiple summary elements.',
  },

  {
    id: 'legend-outside-valid-parent',
    selector: 'legend:not(fieldset > legend,optgroup > legend)',
    description: 'A legend must be a direct child of fieldset or optgroup.',
  },
  {
    id: 'fieldset-legend-not-first',
    selector: 'fieldset > :not(legend,script,template) ~ legend',
    description: 'A fieldset legend must be its first element child.',
  },
  {
    id: 'multiple-fieldset-legends',
    selector: 'fieldset > legend ~ legend',
    description: 'A fieldset cannot contain multiple legend elements.',
  },

  {
    id: 'figcaption-outside-figure',
    selector: 'figcaption:not(figure > figcaption)',
    description: 'A figcaption must be a direct child of figure.',
  },
  {
    id: 'multiple-figure-captions',
    selector: 'figure > figcaption ~ figcaption',
    description: 'A figure cannot contain multiple figcaption elements.',
  },
  {
    id: 'figcaption-not-first-or-last',
    selector: 'figure > :not(figcaption,script,template) ~ figcaption ~ :not(script,template)',
    description: 'A figcaption must be the first or last element child of figure.',
  },

  // --------------------------------------------------
  // 3. ELEMENTS WITH NO ELEMENT CHILDREN
  // --------------------------------------------------

  {
    id: 'void-elements-have-children',
    selector: `${VOID_ELEMENTS.join(',')} > *`,
    description: 'Void elements cannot have child elements.',
  },
  {
    id: 'text-only-elements-have-element-children',
    selector: 'title > *,textarea > *,script > *,style > *,iframe > *',
    description:
      'These elements use text or raw-text content models and cannot contain HTML element children.',
  },
  {
    id: 'empty-option-content-model',
    selector: 'option[label][value] > *',
    description: 'An option with both label and value attributes has an empty content model.',
  },

  {
    id: 'void-element-source-end-tags',
    selector: null,
    sourceOnly: true,
    description:
      'The original HTML source must not contain end tags for void elements: area, base, br, col, embed, hr, img, input, link, meta, source, track, and wbr.',
  },

  // --------------------------------------------------
  // 4. REQUIRED PARENTS
  // --------------------------------------------------

  {
    id: 'orphaned-list-items',
    selector: 'li:not(ul li,ol li,menu li)',
    description: 'An li must belong to ul, ol, or menu.',
  },
  {
    id: 'orphaned-definition-terms',
    selector: 'dt:not(dl > dt,dl > div > dt)',
    description: 'A dt must belong directly to dl or to a permitted div group inside dl.',
  },
  {
    id: 'orphaned-definition-descriptions',
    selector: 'dd:not(dl > dd,dl > div > dd)',
    description: 'A dd must belong directly to dl or to a permitted div group inside dl.',
  },

  {
    id: 'orphaned-table-captions',
    selector: 'caption:not(table > caption)',
    description: 'A caption must be a direct child of table.',
  },
  {
    id: 'orphaned-table-column-groups',
    selector: 'colgroup:not(table > colgroup)',
    description: 'A colgroup must be a direct child of table.',
  },
  {
    id: 'orphaned-table-columns',
    selector: 'col:not(colgroup > col)',
    description: 'A col must be a direct child of colgroup.',
  },
  {
    id: 'orphaned-table-heads',
    selector: 'thead:not(table > thead)',
    description: 'A thead must be a direct child of table.',
  },
  {
    id: 'orphaned-table-bodies',
    selector: 'tbody:not(table > tbody)',
    description: 'A tbody must be a direct child of table.',
  },
  {
    id: 'orphaned-table-feet',
    selector: 'tfoot:not(table > tfoot)',
    description: 'A tfoot must be a direct child of table.',
  },
  {
    id: 'orphaned-table-rows',
    selector: 'tr:not(table > tr,thead > tr,tbody > tr,tfoot > tr)',
    description: 'A tr must belong directly to table, thead, tbody, or tfoot.',
  },
  {
    id: 'orphaned-table-cells',
    selector: 'td:not(tr > td),th:not(tr > th)',
    description: 'A td or th must be a direct child of tr.',
  },

  {
    id: 'orphaned-map-areas',
    selector: 'area:not(map > area)',
    description: 'An area must belong to a map.',
  },

  {
    id: 'orphaned-track-elements',
    selector: 'track:not(audio > track,video > track)',
    description: 'A track must belong to audio or video.',
  },

  {
    id: 'orphaned-sources',
    selector: 'source:not(picture > source,audio > source,video > source)',
    description: 'A source must belong to picture, audio, or video.',
  },

  // Current select model also allows customizable selects.
  {
    id: 'orphaned-selectedcontent',
    selector: 'selectedcontent:not(select > button selectedcontent)',
    description: 'A selectedcontent element must be within the first button child of a select.',
  },

  // Legacy elements
  {
    id: 'orphaned-param',
    selector: 'param:not(object > param)',
    description: 'The obsolete param element must belong to object.',
  },
  {
    id: 'orphaned-frame',
    selector: 'frame:not(frameset > frame)',
    description: 'The obsolete frame element must belong to frameset.',
  },

  // --------------------------------------------------
  // 5. DOCUMENT STRUCTURE AND ORDERING
  // --------------------------------------------------

  {
    id: 'invalid-html-root-children',
    selector: 'html > :not(head,body)',
    description: 'The html element must contain head and body in the required order.',
  },
  {
    id: 'multiple-head-elements',
    selector: 'html > head ~ head',
    description: 'The document cannot contain multiple head elements.',
  },
  {
    id: 'multiple-body-elements',
    selector: 'html > body ~ body',
    description: 'The document cannot contain multiple body elements.',
  },
  {
    id: 'head-after-body',
    selector: 'html > body ~ head',
    description: 'The head element must precede the body element.',
  },

  {
    id: 'invalid-head-children',
    selector: 'head > :not(base,link,meta,noscript,script,style,template,title)',
    description: 'The head can contain metadata content and script-supporting elements only.',
  },
  {
    id: 'multiple-head-titles',
    selector: 'head > title ~ title',
    description: 'The head cannot contain multiple title elements.',
  },
  {
    id: 'multiple-base-elements',
    selector: 'head > base ~ base',
    description: 'The head cannot contain multiple base elements.',
  },
  {
    id: 'title-outside-head',
    selector: 'title:not(head > title,svg title)',
    description: 'An HTML title element must belong to head.',
  },
  {
    id: 'base-outside-head',
    selector: 'base:not(head > base)',
    description: 'A base element must belong directly to head.',
  },

  // Header/footer and main restrictions
  {
    id: 'main-inside-restricted-ancestor',
    selector: 'article main,aside main,footer main,header main,nav main',
    description: 'A main element cannot be nested within article, aside, footer, header, or nav.',
  },

  // Ruby structure
  {
    id: 'orphaned-ruby-text',
    selector: 'rt:not(ruby rt,rtc rt)',
    description: 'An rt element must belong to an appropriate ruby annotation context.',
  },
  {
    id: 'orphaned-ruby-parenthesis',
    selector: 'rp:not(ruby rp,rtc rp)',
    description: 'An rp element must belong to a ruby annotation context.',
  },
  {
    id: 'orphaned-ruby-text-container',
    selector: 'rtc:not(ruby > rtc)',
    description: 'An rtc element must belong to ruby.',
  },

  // Obsolete frameset model
  {
    id: 'invalid-frameset-children',
    selector: 'frameset > :not(frame,frameset,noframes)',
    description:
      'An obsolete frameset can contain frame, nested frameset, and noframes elements only.',
  },
] as const satisfies readonly StructuralHtmlCheck[]

export interface StructuralHtmlCheck {
  id: string
  selector: string | null
  description: string
  sourceOnly?: boolean
  customCheck?: string
}

export interface CspDirectiveRule {
  directive: string
  description: string
  reference: string
  suggestedValues: string[]
  validate: (directivesMap: Map<string, string[]>) => boolean
}

export type StructuralRuleId = (typeof STRUCTURAL_HTML_CHECKS)[number]['id']

export type MisusedElementsMap = Record<StructuralRuleId, MisusedElementDetail[]>

export interface SecurityHeaderRule {
  id: string
  header: string
  description: string
  reference: string
  suggestedValues: string[]
  cspDirectives?: readonly CspDirectiveRule[]
  validate: (value: string | null) => boolean
}

// constants

export const COMMON_DKIM_SELECTORS = [
  'default',
  'google',
  'selector1',
  'selector2',
  'k1',
  's1',
  's2',
  'mail',
  'dkim',
] as const

export interface WafProviderRule {
  name: string
  headers: readonly string[]
}

export const EXPOSED_SERVER_HEADERS = [
  'x-powered-by',
  'server',
  'x-aspnet-version',
  'x-aspnetmvc-version',
  'x-generator',
  'x-drupal-cache',
  'x-powered-cms',
  'x-redirect-by',
  'x-runtime',
] as const

export const WAF_PROVIDERS: readonly WafProviderRule[] = [
  { name: 'Cloudflare', headers: ['cf-ray', 'cf-cache-status', 'cf-mitigated'] },
  { name: 'AWS WAF', headers: ['x-amzn-waf-action', 'x-amz-cf-id'] },
  { name: 'Vercel', headers: ['x-vercel-id'] },
  { name: 'Akamai', headers: ['akamai-grn', 'x-akamai-transformed'] },
  { name: 'Fastly', headers: ['x-fastly-request-id', 'x-served-by'] },
  { name: 'Imperva', headers: ['x-iinfo', 'x-cdn'] },
  { name: 'Sucuri', headers: ['x-sucuri-id', 'x-sucuri-cache'] },
  { name: 'Barracuda', headers: ['barra-counter'] },
  { name: 'F5 BIG-IP ASM', headers: ['x-wa-info'] },
  { name: 'Azure Front Door / WAF', headers: ['x-azure-ref', 'x-fd-int-roxy-purgeid'] },
]

export const CAA_TAG_KEYS = ['issue', 'issuewild', 'iodef', 'contactemail', 'contactphone'] as const

export const CSP_DIRECTIVE_RULES: readonly CspDirectiveRule[] = [
  {
    directive: 'default-src',
    description:
      'Fallback source list for fetch and resource directives when not explicitly defined.',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/default-src',
    suggestedValues: ["'self'", "'none'"],
    validate: map => {
      const sources = map.get('default-src')
      return Boolean(sources && sources.length > 0 && !hasUnsafeInlineOrWildcard(sources))
    },
  },
  {
    directive: 'script-src',
    description: 'Controls valid JavaScript sources to prevent cross-site scripting (XSS).',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/script-src',
    suggestedValues: ["'self'", "'strict-dynamic'"],
    validate: map => {
      const sources = map.get('script-src') ?? map.get('default-src')
      return Boolean(sources && sources.length > 0 && !hasUnsafeInlineOrWildcard(sources))
    },
  },
  {
    directive: 'style-src',
    description: 'Controls valid stylesheet sources.',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/style-src',
    suggestedValues: ["'self'"],
    validate: map => {
      const sources = map.get('style-src') ?? map.get('default-src')
      return Boolean(sources && sources.length > 0 && !sources.includes('*'))
    },
  },
  {
    directive: 'img-src',
    description: 'Controls valid image sources.',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/img-src',
    suggestedValues: ["'self'", 'data:', 'https:'],
    validate: map => {
      const sources = map.get('img-src') ?? map.get('default-src')
      return Boolean(sources && sources.length > 0)
    },
  },
  {
    directive: 'connect-src',
    description:
      'Restricts URLs loaded via script interfaces (fetch, XHR, WebSocket, EventSource).',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/connect-src',
    suggestedValues: ["'self'"],
    validate: map => {
      const sources = map.get('connect-src') ?? map.get('default-src')
      return Boolean(sources && sources.length > 0 && !sources.includes('*'))
    },
  },
  {
    directive: 'frame-ancestors',
    description:
      'Specifies valid parents that may embed the page via frame, iframe, object, or embed.',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/frame-ancestors',
    suggestedValues: ["'none'", "'self'"],
    validate: map => {
      const sources = map.get('frame-ancestors')
      return Boolean(sources && sources.length > 0 && !sources.includes('*'))
    },
  },
  {
    directive: 'object-src',
    description: 'Restricts plugins (object, embed, applet); should typically be none.',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/object-src',
    suggestedValues: ["'none'"],
    validate: map => {
      const sources = map.get('object-src') ?? map.get('default-src')
      return Boolean(sources && sources.length > 0 && !sources.includes('*'))
    },
  },
  {
    directive: 'base-uri',
    description:
      'Restricts URLs that can be used in a document base element to prevent base-tag hijacking.',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/base-uri',
    suggestedValues: ["'self'", "'none'"],
    validate: map => {
      const sources = map.get('base-uri')
      return Boolean(sources && sources.length > 0 && !sources.includes('*'))
    },
  },
  {
    directive: 'form-action',
    description: 'Restricts valid targets for form submissions.',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/form-action',
    suggestedValues: ["'self'"],
    validate: map => {
      const sources = map.get('form-action')
      return Boolean(sources && sources.length > 0 && !sources.includes('*'))
    },
  },
  {
    directive: 'upgrade-insecure-requests',
    description:
      'Instructs user agents to treat HTTP URLs as HTTPS before making network requests.',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/upgrade-insecure-requests',
    suggestedValues: ['upgrade-insecure-requests'],
    validate: map => map.has('upgrade-insecure-requests'),
  },
]

const MINIMUM_HSTS_MAX_AGE = 86_400

export const SECURITY_HEADER_RULES: readonly SecurityHeaderRule[] = [
  {
    id: 'strict-transport-security',
    header: 'strict-transport-security',
    description: 'Enforces HTTPS connections and prevents protocol downgrade attacks.',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security',
    suggestedValues: [
      'max-age=31536000; includeSubDomains; preload',
      'max-age=31536000; includeSubDomains',
    ],
    validate: value => {
      if (!value) {
        return false
      }
      const match = value.match(REGEX_HSTS_MAX_AGE)
      return Boolean(match && Number(match[1]) >= MINIMUM_HSTS_MAX_AGE)
    },
  },
  {
    id: 'content-security-policy',
    header: 'content-security-policy',
    description:
      'Restricts resource origins and directives to mitigate XSS, clickjacking, and injection.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy',
    suggestedValues: [
      "default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
    ],
    cspDirectives: CSP_DIRECTIVE_RULES,
    validate: value => {
      if (!value?.trim()) {
        return false
      }
      const parsed = parseCspDirectives(value)
      if (parsed.size === 0) {
        return false
      }
      const coreRules = CSP_DIRECTIVE_RULES.filter(r =>
        ['default-src', 'script-src', 'frame-ancestors', 'object-src', 'base-uri'].includes(
          r.directive
        )
      )
      return coreRules.every(rule => rule.validate(parsed))
    },
  },
  {
    id: 'x-content-type-options',
    header: 'x-content-type-options',
    description: 'Prevents browsers from MIME-sniffing responses away from declared content-type.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options',
    suggestedValues: ['nosniff'],
    validate: value => Boolean(value && value.trim().toLowerCase() === 'nosniff'),
  },
  {
    id: 'x-frame-options',
    header: 'x-frame-options',
    description: 'Controls whether the page can be embedded in frames to mitigate clickjacking.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options',
    suggestedValues: ['DENY', 'SAMEORIGIN'],
    validate: value => {
      if (!value) {
        return false
      }
      const normalized = value.trim().toUpperCase()
      return normalized === 'DENY' || normalized === 'SAMEORIGIN'
    },
  },
  {
    id: 'referrer-policy',
    header: 'referrer-policy',
    description: 'Limits how much referrer information is sent with outgoing requests.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy',
    suggestedValues: ['strict-origin-when-cross-origin', 'no-referrer', 'same-origin'],
    validate: value => {
      if (!value) {
        return false
      }
      const allowed = new Set([
        'no-referrer',
        'no-referrer-when-downgrade',
        'origin',
        'origin-when-cross-origin',
        'same-origin',
        'strict-origin',
        'strict-origin-when-cross-origin',
      ])
      return allowed.has(value.trim().toLowerCase())
    },
  },
  {
    id: 'permissions-policy',
    header: 'permissions-policy',
    description: 'Restricts access to sensitive browser features and APIs.',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Permissions-Policy',
    suggestedValues: ['camera=(), microphone=(), geolocation=(), payment=()'],
    validate: value => Boolean(value && value.trim().length > 0),
  },
  {
    id: 'cross-origin-opener-policy',
    header: 'cross-origin-opener-policy',
    description:
      'Isolates the browsing context from cross-origin windows to mitigate XS-Leaks and Spectre.',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Opener-Policy',
    suggestedValues: ['same-origin', 'same-origin-allow-popups'],
    validate: value => {
      if (!value) {
        return false
      }
      const normalized = value.trim().toLowerCase()
      return (
        normalized === 'same-origin' ||
        normalized === 'same-origin-allow-popups' ||
        normalized === 'unsafe-none'
      )
    },
  },
  {
    id: 'cross-origin-embedder-policy',
    header: 'cross-origin-embedder-policy',
    description: 'Requires cross-origin subresources to opt in before loading in the context.',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Embedder-Policy',
    suggestedValues: ['require-corp', 'credentialless'],
    validate: value => {
      if (!value) {
        return false
      }
      const normalized = value.trim().toLowerCase()
      return (
        normalized === 'require-corp' ||
        normalized === 'credentialless' ||
        normalized === 'unsafe-none'
      )
    },
  },
  {
    id: 'cross-origin-resource-policy',
    header: 'cross-origin-resource-policy',
    description:
      'Protects resources against cross-origin reads (such as Spectre or cross-site script/media inclusion).',
    reference:
      'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Resource-Policy',
    suggestedValues: ['same-origin', 'same-site', 'cross-origin'],
    validate: value => {
      if (!value) {
        return false
      }
      const normalized = value.trim().toLowerCase()
      return (
        normalized === 'same-origin' || normalized === 'same-site' || normalized === 'cross-origin'
      )
    },
  },
]

export const TECH_FINGERPRINTS = [
  // CMS AND SITE BUILDERS
  {
    name: 'WordPress',
    category: 'cms',
    signals: {
      html: [/\/wp-content\//iu, /\/wp-includes\//iu, /name=["']generator["'][^>]+wordpress/iu],
      assets: [/\/wp-content\//iu, /\/wp-includes\//iu],
      cookies: [/^wordpress_/iu, /^wp-settings-/iu],
    },
  },
  {
    name: 'Shopify',
    category: 'cms',
    signals: {
      html: [/cdn\.shopify\.com/iu, /shopify-section/iu, /shopify\.theme/iu],
      assets: [/cdn\.shopify\.com/iu, /shopifycloud\.com/iu],
      cookies: [/^_shopify_[sy]$/iu],
      globals: [/#\bShopify\b/iu],
    },
  },
  {
    name: 'Wix',
    category: 'cms',
    signals: {
      html: [/wixstatic\.com/iu, /parastorage\.com/iu, /data-mesh-id/iu],
      assets: [/wixstatic\.com/iu, /parastorage\.com/iu, /wixmp\.com/iu],
      headers: [/x-wix-/iu],
    },
  },
  {
    name: 'Webflow',
    category: 'cms',
    signals: {
      html: [/data-wf-site/iu, /webflow\.js/iu],
      assets: [/website-files\.com/iu, /webflow\.com\/js\//iu],
      globals: [/\bWebflow\b/iu],
    },
  },
  {
    name: 'Squarespace',
    category: 'cms',
    signals: {
      html: [/static\d*\.squarespace\.com/iu, /squarespace-cdn\.com/iu],
      assets: [/squarespace\.com/iu, /sqspcdn\.com/iu],
      headers: [/server:\s*squarespace/iu],
    },
  },
  {
    name: 'Ghost',
    category: 'cms',
    signals: {
      html: [/content=["']ghost["']/iu, /ghost-url/iu],
      assets: [/\/ghost\/api\//iu, /ghost\.org/iu],
      headers: [/x-ghost-cache-status/iu],
    },
  },
  {
    name: 'Drupal',
    category: 'cms',
    signals: {
      html: [/\bdrupalSettings\b/u, /\/sites\/(?:default|all)\/(?:files|modules|themes)\//u],
      assets: [/\/sites\/(?:default|all)\/(?:modules|themes)\//u],
      headers: [/^x-drupal-cache:/imu, /^x-generator:\s*drupal/imu],
    },
  },
  {
    name: 'Joomla',
    category: 'cms',
    signals: {
      html: [/content=["']joomla!/iu, /\/media\/system\/js\//iu],
      assets: [/\/media\/system\/js\//iu, /\/components\/com_/iu],
      headers: [/x-content-encoded-by:\s*joomla/iu],
    },
  },
  {
    name: 'Adobe Commerce / Magento',
    category: 'cms',
    signals: {
      html: [/text\/x-magento-init/iu, /mage-cache-storage/iu],
      assets: [/\/static\/version\d+\/frontend\//iu, /\/mage\//iu],
      cookies: [/^mage-/iu, /^form_key$/iu],
    },
  },
  {
    name: 'PrestaShop',
    category: 'cms',
    signals: {
      html: [/\/modules\/ps_[a-z0-9_-]+\//iu, /prestashop\.js/iu],
      assets: [/\/modules\/ps_/iu],
      headers: [/^x-powered-by:\s*prestashop/imu],
    },
  },
  {
    name: 'OpenCart',
    category: 'cms',
    signals: {
      html: [/catalog\/view\/theme\//iu, /catalog\/view\/javascript\/common\.js/iu],
      assets: [/catalog\/view\/javascript\/common\.js/iu],
      cookies: [/^oc_session/iu],
    },
  },
  {
    name: 'TYPO3',
    category: 'cms',
    signals: {
      html: [/typo3temp/iu, /typo3conf/iu],
      assets: [/typo3temp/iu, /typo3conf/iu],
    },
  },
  {
    name: 'Craft CMS',
    category: 'cms',
    signals: {
      html: [/craft\.cms/iu],
      headers: [/x-powered-by:\s*craft cms/iu],
    },
  },
  {
    name: 'HubSpot CMS',
    category: 'cms',
    signals: {
      html: [/hs-sites\.com/iu, /hs-scripts\.com/iu, /hubspotcms/iu],
      assets: [/hs-sites\.com/iu, /hs-scripts\.com/iu],
      headers: [/x-hs-hub-id/iu],
    },
  },
  {
    name: 'Contentful',
    category: 'cms',
    signals: {
      assets: [/ctfassets\.net/iu, /cdn\.contentful\.com/iu],
      html: [/ctfassets\.net/iu, /cdn\.contentful\.com/iu],
    },
  },
  {
    name: 'Sanity',
    category: 'cms',
    signals: {
      assets: [/cdn\.sanity\.io/iu],
      html: [/sanity\.io\/images/iu],
    },
  },
  {
    name: 'Strapi',
    category: 'cms',
    signals: {
      headers: [/^x-powered-by:\s*strapi/imu],
      assets: [/\/strapi\//iu],
    },
  },
  {
    name: 'Storyblok',
    category: 'cms',
    signals: {
      assets: [/a\.storyblok\.com/iu, /a2\.storyblok\.com/iu],
      html: [/data-blok-c/iu, /storyblok\.com/iu],
    },
  },
  {
    name: 'Prismic',
    category: 'cms',
    signals: {
      assets: [/cdn\.prismic\.io/iu, /prismic\.io\/prismic\.js/iu],
      html: [/data-wio-id/iu, /cdn\.prismic\.io/iu],
    },
  },
  {
    name: 'Framer',
    category: 'cms',
    signals: {
      assets: [/framerusercontent\.com/iu, /framer\.com/iu],
      html: [/data-framer-/iu],
    },
  },
  {
    name: 'Duda',
    category: 'cms',
    signals: {
      assets: [/multiscreensite\.com/iu, /duda\.co/iu],
      html: [/duda-/iu],
    },
  },
  {
    name: 'Weebly',
    category: 'cms',
    signals: {
      assets: [/cdn2\.editmysite\.com/iu, /editmysite\.com/iu],
      html: [/editmysite\.com/iu],
    },
  },
  {
    name: 'Blogger',
    category: 'cms',
    signals: {
      html: [/blogger\.com/iu, /blogspot\.com/iu],
      assets: [/blogger\.com/iu, /blogspot\.com/iu],
    },
  },
  {
    name: 'Tilda',
    category: 'cms',
    signals: {
      assets: [/tildacdn\.com/iu],
      html: [/tildacdn\.com/iu],
    },
  },

  // FRAMEWORKS AND LIBRARIES
  {
    name: 'Next.js',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/id=["']__next["']/u, /__NEXT_DATA__/u, /self\.__next_f/u],
      assets: [/_next\/static\//u, /_next\/image/u],
      globals: [/^__NEXT_DATA__$/u, /^__next_f$/u],
    },
  },
  {
    name: 'Nuxt',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/id=["']__nuxt["']/iu, /__NUXT__/iu],
      assets: [/_nuxt\//iu],
      globals: [/__NUXT__/iu],
    },
  },
  {
    name: 'Astro',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/<astro-island\b/u, /astro-slot/u],
      assets: [/\/_astro\//u],
    },
  },
  {
    name: 'React',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/data-reactroot/iu, /data-reactid/iu],
      assets: [/react-dom(?:\.production)?(?:\.min)?\.js/iu],
      globals: [/__REACT_DEVTOOLS_GLOBAL_HOOK__/iu],
    },
  },
  {
    name: 'Vue.js',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/data-v-app/iu, /data-v-[\da-f]{6,}/iu],
      assets: [/vue(?:\.runtime)?(?:\.global)?(?:\.prod)?\.js/iu],
      globals: [/__VUE__/iu, /__VUE_DEVTOOLS_GLOBAL_HOOK__/iu],
    },
  },
  {
    name: 'Angular',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/ng-version=/iu, /ng-reflect-/iu],
      assets: [/angular(?:\.min)?\.js/iu],
      globals: [/getAllAngularRootElements/iu],
    },
  },
  {
    name: 'Svelte',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/data-svelte-h/u, /\bsvelte-[a-z0-9_-]+\b/u],
      assets: [/\/_app\/immutable\/chunks\/svelte/u],
    },
  },
  {
    name: 'SvelteKit',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/data-sveltekit-/iu],
      assets: [/\/_app\/immutable\//iu],
    },
  },
  {
    name: 'jQuery',
    category: 'frameworksAndLibraries',
    signals: {
      assets: [/jquery(?:-\d+(?:\.\d+){0,2})?(?:\.min)?\.js/iu],
      globals: [/\bjQuery\b/iu],
    },
  },
  {
    name: 'Gatsby',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/id=["']___gatsby["']/iu],
      assets: [/\/page-data\//iu, /gatsby-/iu],
    },
  },
  {
    name: 'Remix',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/__remixContext/iu],
      assets: [/\/build\/routes\//iu],
      globals: [/__remixContext/iu],
    },
  },
  {
    name: 'Preact',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/_preactattr_/u],
      assets: [/\/preact(?:\.min)?\.m?js/u],
    },
  },
  {
    name: 'Alpine.js',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/\bx-data(?:=|\s)/u, /\bx-init(?:=|\s)/u],
      assets: [/alpinejs/u],
      globals: [/^Alpine$/u],
    },
  },
  {
    name: 'htmx',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/hx-get=/iu, /hx-post=/iu, /hx-trigger=/iu],
      assets: [/htmx(?:\.min)?\.js/iu],
      globals: [/\bhtmx\b/iu],
    },
  },
  {
    name: 'Ember.js',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/ember-view/u],
      assets: [/ember(?:\.debug|\.prod)?(?:\.min)?\.js/u],
      globals: [/^Ember$/u],
    },
  },
  {
    name: 'Backbone.js',
    category: 'frameworksAndLibraries',
    signals: {
      assets: [/backbone(?:-min)?\.js/u],
      globals: [/^Backbone$/u],
    },
  },
  {
    name: 'Qwik',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/q:container/u, /q:render/u],
      assets: [/qwik(?:\.min)?\.mjs/u],
    },
  },
  {
    name: 'SolidJS',
    category: 'frameworksAndLibraries',
    signals: {
      html: [/_\$hyd/iu],
      assets: [/solid-js/iu],
    },
  },

  // UI AND CSS FRAMEWORKS
  {
    name: 'Tailwind CSS',
    category: 'uiFrameworks',
    signals: {
      assets: [/cdn\.tailwindcss\.com/iu, /tailwindcss/iu],
      html: [
        /cdn\.tailwindcss\.com/iu,
        /--tw-(?:border-spacing|translate-|rotate|skew|scale|ring-|shadow)/u,
        /\b(?:sm|md|lg|xl|2xl|dark|hover|focus):(?:flex|grid|block|hidden|text-|bg-|p-|px-|py-|m-|mx-|my-|w-|h-)/u,
      ],
    },
  },
  {
    name: 'Bootstrap',
    category: 'uiFrameworks',
    signals: {
      assets: [/bootstrap(?:\.min)?\.(?:css|js)/iu],
      html: [/bootstrap(?:\.min)?\.(?:css|js)/iu],
    },
  },
  {
    name: 'Material UI',
    category: 'uiFrameworks',
    signals: {
      html: [/Mui[A-Z][\w-]*-root/iu],
      assets: [/@mui\//iu],
    },
  },
  {
    name: 'Angular Material',
    category: 'uiFrameworks',
    signals: {
      html: [/mat-mdc-/iu, /mat-typography/iu],
      assets: [/material(?:\.min)?\.css/iu],
    },
  },
  {
    name: 'Vuetify',
    category: 'uiFrameworks',
    signals: {
      html: [/v-application/iu, /v-btn/iu],
      assets: [/vuetify/iu],
    },
  },
  {
    name: 'Chakra UI',
    category: 'uiFrameworks',
    signals: {
      html: [/chakra-ui/iu, /chakra-/iu],
      assets: [/@chakra-ui\//iu],
    },
  },
  {
    name: 'Ant Design',
    category: 'uiFrameworks',
    signals: {
      html: [/ant-btn/iu, /ant-layout/iu],
      assets: [/antd(?:\.min)?\.css/iu, /\/antd\//iu],
    },
  },
  {
    name: 'Bulma',
    category: 'uiFrameworks',
    signals: {
      assets: [/bulma(?:\.min)?\.css/iu],
    },
  },
  {
    name: 'Foundation',
    category: 'uiFrameworks',
    signals: {
      assets: [/foundation(?:\.min)?\.css/iu, /foundation(?:\.min)?\.js/iu],
    },
  },
  {
    name: 'DaisyUI',
    category: 'uiFrameworks',
    signals: {
      assets: [/daisyui/iu],
      html: [/data-theme=["'](?:light|dark|cupcake|corporate|business)["']/iu],
    },
  },
  {
    name: 'Mantine',
    category: 'uiFrameworks',
    signals: {
      html: [/mantine-[\w-]+/iu],
      assets: [/@mantine\//iu],
    },
  },
  {
    name: 'Semantic UI',
    category: 'uiFrameworks',
    signals: {
      assets: [/semantic(?:\.min)?\.css/iu],
      html: [/ui\.segment/iu, /ui\.button/iu],
    },
  },

  // HOSTING AND CDN
  {
    name: 'Vercel',
    category: 'hostingAndCdn',
    signals: {
      headers: [/x-vercel-id/iu, /x-vercel-cache/iu, /server:\s*vercel/iu],
      assets: [/vercel\.app/iu],
    },
  },
  {
    name: 'Netlify',
    category: 'hostingAndCdn',
    signals: {
      headers: [/x-nf-request-id/iu, /server:\s*netlify/iu],
      assets: [/netlify\.app/iu],
    },
  },
  {
    name: 'Cloudflare',
    category: 'hostingAndCdn',
    signals: {
      headers: [/cf-ray/iu, /cf-cache-status/iu, /server:\s*cloudflare/iu],
    },
  },
  {
    name: 'Amazon CloudFront',
    category: 'hostingAndCdn',
    signals: {
      headers: [/^x-amz-cf-id:/imu, /^x-amz-cf-pop:/imu, /^via:.*cloudfront/imu],
      assets: [/\.cloudfront\.net/iu],
    },
  },
  {
    name: 'Fastly',
    category: 'hostingAndCdn',
    signals: {
      headers: [/^x-fastly-request-id:/imu, /^x-served-by:\s*cache-/imu],
      assets: [/\.fastly\.net/iu, /fastly\.net/iu],
    },
  },
  {
    name: 'Akamai',
    category: 'hostingAndCdn',
    signals: {
      headers: [/^x-akamai-/imu, /^akamai-grn:/imu],
      assets: [/akamaihd\.net/iu, /akamaized\.net/iu],
    },
  },
  {
    name: 'Azure Front Door',
    category: 'hostingAndCdn',
    signals: {
      headers: [/x-azure-ref/iu, /x-fd-int-roxy-purgeid/iu],
    },
  },
  {
    name: 'Google Cloud CDN',
    category: 'hostingAndCdn',
    signals: {
      headers: [/via:.*google/iu, /server:\s*google frontend/iu],
    },
  },
  {
    name: 'Bunny CDN',
    category: 'hostingAndCdn',
    signals: {
      headers: [/server:\s*bunnycdn/iu, /cdn-request-id/iu],
      assets: [/b-cdn\.net/iu],
    },
  },
  {
    name: 'GitHub Pages',
    category: 'hostingAndCdn',
    signals: {
      headers: [/server:\s*github\.com/iu],
      assets: [/github\.io/iu],
    },
  },
  {
    name: 'Render',
    category: 'hostingAndCdn',
    signals: {
      assets: [/onrender\.com/iu],
      headers: [/x-render-origin-server/iu],
    },
  },
  {
    name: 'Fly.io',
    category: 'hostingAndCdn',
    signals: {
      headers: [/fly-request-id/iu],
      assets: [/fly\.dev/iu],
    },
  },
  {
    name: 'Railway',
    category: 'hostingAndCdn',
    signals: {
      assets: [/up\.railway\.app/iu],
      headers: [/x-railway-/iu],
    },
  },
  {
    name: 'Heroku',
    category: 'hostingAndCdn',
    signals: {
      headers: [/via:.*vegur/iu],
      assets: [/herokuapp\.com/iu],
    },
  },
  {
    name: 'Firebase Hosting',
    category: 'hostingAndCdn',
    signals: {
      headers: [/server:\s*firebase/iu],
      assets: [/web\.app/iu, /firebaseapp\.com/iu],
    },
  },

  // WEB SERVERS
  {
    name: 'nginx',
    category: 'webServers',
    signals: {
      headers: [/server:\s*nginx/iu],
    },
  },
  {
    name: 'Apache',
    category: 'webServers',
    signals: {
      headers: [/server:\s*apache/iu],
    },
  },
  {
    name: 'LiteSpeed',
    category: 'webServers',
    signals: {
      headers: [/server:\s*litespeed/iu],
    },
  },
  {
    name: 'Caddy',
    category: 'webServers',
    signals: {
      headers: [/server:\s*caddy/iu],
    },
  },
  {
    name: 'Microsoft IIS',
    category: 'webServers',
    signals: {
      headers: [/server:\s*microsoft-iis/iu],
    },
  },
  {
    name: 'OpenResty',
    category: 'webServers',
    signals: {
      headers: [/server:\s*openresty/iu],
    },
  },
  {
    name: 'Envoy',
    category: 'webServers',
    signals: {
      headers: [/server:\s*envoy/iu],
    },
  },

  // LANGUAGES AND RUNTIMES (ONLY WHEN EXPOSED)
  {
    name: 'PHP',
    category: 'languagesAndRuntimes',
    signals: {
      headers: [/x-powered-by:\s*php/iu],
      cookies: [/^phpsessid$/iu],
    },
  },
  {
    name: 'Node.js',
    category: 'languagesAndRuntimes',
    signals: {
      headers: [/x-powered-by:\s*node\.?js/iu],
    },
  },
  {
    name: 'Python',
    category: 'languagesAndRuntimes',
    signals: {
      headers: [/x-powered-by:\s*python/iu],
    },
  },
  {
    name: 'Ruby',
    category: 'languagesAndRuntimes',
    signals: {
      headers: [/^x-powered-by:\s*phusion passenger/imu, /^x-rack-cache:/imu],
      cookies: [/^_[a-z0-9_]+_session$/iu],
    },
  },
  {
    name: 'ASP.NET',
    category: 'languagesAndRuntimes',
    signals: {
      headers: [/x-powered-by:\s*asp\.net/iu, /x-aspnet-version/iu],
      cookies: [/^asp\.net_sessionid$/iu],
    },
  },
  {
    name: 'Java',
    category: 'languagesAndRuntimes',
    signals: {
      cookies: [/^jsessionid$/iu],
      headers: [/x-powered-by:\s*servlet/iu],
    },
  },

  // ANALYTICS
  {
    name: 'Google Analytics 4',
    category: 'analytics',
    signals: {
      assets: [/google-analytics\.com\/(?:g\/)?collect/iu, /googletagmanager\.com\/gtag\/js/iu],
      html: [/gtag\(['"]config['"]\s*,\s*['"]G-/iu],
    },
  },
  {
    name: 'Matomo',
    category: 'analytics',
    signals: {
      assets: [/matomo\.js/iu, /piwik\.js/iu, /matomo\.php/iu],
      globals: [/\b_paq\b/iu],
    },
  },
  {
    name: 'Plausible',
    category: 'analytics',
    signals: {
      assets: [/plausible\.io\/js\//iu],
      globals: [/\bplausible\b/iu],
    },
  },
  {
    name: 'Fathom',
    category: 'analytics',
    signals: {
      assets: [/usefathom\.com/iu],
      globals: [/\bfathom\b/iu],
    },
  },
  {
    name: 'Umami',
    category: 'analytics',
    signals: {
      assets: [/umami(?:\.is|\.com)?\/script/iu],
      globals: [/\bumami\b/iu],
    },
  },
  {
    name: 'PostHog',
    category: 'analytics',
    signals: {
      assets: [/posthog\.com/iu, /posthog\.js/iu],
      globals: [/\bposthog\b/iu],
    },
  },
  {
    name: 'Mixpanel',
    category: 'analytics',
    signals: {
      assets: [/cdn\.mxpnl\.com/iu, /mixpanel\.com/iu],
      globals: [/\bmixpanel\b/iu],
    },
  },
  {
    name: 'Amplitude',
    category: 'analytics',
    signals: {
      assets: [/amplitude\.com\/libs/iu],
      globals: [/\bamplitude\b/iu],
    },
  },
  {
    name: 'Segment',
    category: 'analytics',
    signals: {
      assets: [/cdn\.segment\.com/iu, /api\.segment\.io/iu],
    },
  },
  {
    name: 'Adobe Analytics',
    category: 'analytics',
    signals: {
      assets: [/omtrdc\.net/iu, /assets\.adobedtm\.com/iu],
    },
  },
  {
    name: 'Microsoft Clarity',
    category: 'analytics',
    signals: {
      assets: [/clarity\.ms/iu],
      globals: [/\bclarity\b/iu],
    },
  },
  {
    name: 'Hotjar',
    category: 'analytics',
    signals: {
      assets: [/static\.hotjar\.com/iu, /script\.hotjar\.com/iu],
      globals: [/\bhj\b/iu],
    },
  },
  {
    name: 'Heap',
    category: 'analytics',
    signals: {
      assets: [/heapanalytics\.com/iu],
      globals: [/\bheap\b/iu],
    },
  },

  // TAG MANAGERS
  {
    name: 'Google Tag Manager',
    category: 'tagManagers',
    signals: {
      assets: [/googletagmanager\.com\/gtm\.js/iu],
      html: [/googletagmanager\.com\/gtm\.js/iu],
    },
  },
  {
    name: 'Tealium',
    category: 'tagManagers',
    signals: {
      assets: [/tags\.tiqcdn\.com/iu],
      globals: [/\butag\b/iu],
    },
  },
  {
    name: 'Adobe Launch',
    category: 'tagManagers',
    signals: {
      assets: [/assets\.adobedtm\.com/iu],
    },
  },

  // ADVERTISING AND TRACKING PIXELS
  {
    name: 'Meta Pixel',
    category: 'advertising',
    signals: {
      assets: [/connect\.facebook\.net\/.*\/fbevents\.js/iu],
      globals: [/\bfbq\b/iu],
    },
  },
  {
    name: 'Google Ads',
    category: 'advertising',
    signals: {
      assets: [/googleads\.g\.doubleclick\.net/iu, /googleadservices\.com/iu],
    },
  },
  {
    name: 'TikTok Pixel',
    category: 'advertising',
    signals: {
      assets: [/analytics\.tiktok\.com/iu],
      globals: [/\bttq\b/iu],
    },
  },
  {
    name: 'LinkedIn Insight Tag',
    category: 'advertising',
    signals: {
      assets: [/snap\.licdn\.com/iu],
      globals: [/\b_lintrk\b/iu],
    },
  },
  {
    name: 'Pinterest Tag',
    category: 'advertising',
    signals: {
      assets: [/s\.pinimg\.com\/ct\/core\.js/iu],
      globals: [/\bpintrk\b/iu],
    },
  },

  // A/B TESTING
  {
    name: 'Optimizely',
    category: 'abTesting',
    signals: {
      assets: [/cdn\.optimizely\.com/iu],
      globals: [/\boptimizely\b/iu],
    },
  },
  {
    name: 'VWO',
    category: 'abTesting',
    signals: {
      assets: [/dev\.visualwebsiteoptimizer\.com/iu, /visualwebsiteoptimizer\.com/iu],
      globals: [/\b_VWO\b/iu],
    },
  },
  {
    name: 'AB Tasty',
    category: 'abTesting',
    signals: {
      assets: [/try\.abtasty\.com/iu],
      globals: [/\babtasty\b/iu],
    },
  },
  {
    name: 'Convert',
    category: 'abTesting',
    signals: {
      assets: [/cdn-\d+\.convertexperiments\.com/iu],
      globals: [/^_conv_q$/u, /^convert$/u],
    },
  },

  // CONSENT MANAGERS
  {
    name: 'Cookiebot',
    category: 'consentManagers',
    signals: {
      assets: [/consent\.cookiebot\.com/iu, /consent\.cookiebot\.eu/iu],
      html: [/Cookiebot/iu],
      globals: [/\bCookiebot\b/iu],
    },
  },
  {
    name: 'OneTrust',
    category: 'consentManagers',
    signals: {
      assets: [/cookielaw\.org/iu],
      html: [/onetrust-consent-sdk/iu],
      globals: [/\bOneTrust\b/iu],
    },
  },
  {
    name: 'Usercentrics',
    category: 'consentManagers',
    signals: {
      assets: [/usercentrics\.eu/iu],
      html: [/usercentrics/iu],
      globals: [/\bUC_UI\b/iu],
    },
  },
  {
    name: 'Didomi',
    category: 'consentManagers',
    signals: {
      assets: [/sdk\.privacy-center\.org/iu, /didomi\.io/iu],
      globals: [/^Didomi$/u],
    },
  },
  {
    name: 'iubenda',
    category: 'consentManagers',
    signals: {
      assets: [/iubenda\.com/iu],
      globals: [/\b_iub\b/iu],
    },
  },
  {
    name: 'Osano',
    category: 'consentManagers',
    signals: {
      assets: [/cmp\.osano\.com/iu],
      globals: [/^Osano$/u],
    },
  },

  // E-COMMERCE PLATFORMS
  {
    name: 'Shopify',
    category: 'ecommerce',
    signals: {
      html: [/cdn\.shopify\.com/iu, /data-shopify/iu, /Shopify\.theme/u],
      assets: [/cdn\.shopify\.com/iu, /shopifycloud\.com/iu],
      cookies: [/^_shopify_[sy]$/u],
      globals: [/^Shopify$/u],
    },
  },
  {
    name: 'WooCommerce',
    category: 'ecommerce',
    signals: {
      html: [/woocommerce/iu, /wc-block/iu],
      assets: [/\/woocommerce\//iu, /\/wc-blocks\//iu],
      cookies: [/^woocommerce_/iu, /^wp_woocommerce_session_/iu],
    },
  },
  {
    name: 'Adobe Commerce / Magento',
    category: 'ecommerce',
    signals: {
      html: [/text\/x-magento-init/iu, /mage-cache-storage/iu],
      cookies: [/^mage-/iu],
    },
  },
  {
    name: 'BigCommerce',
    category: 'ecommerce',
    signals: {
      html: [/bigcommerce/iu],
      assets: [/cdn\d*\.bigcommerce\.com/iu],
    },
  },
  {
    name: 'PrestaShop',
    category: 'ecommerce',
    signals: {
      html: [/prestashop/iu],
      assets: [/\/modules\/ps_/iu],
    },
  },
  {
    name: 'OpenCart',
    category: 'ecommerce',
    signals: {
      html: [/route=product\//iu, /catalog\/view\/theme/iu],
      cookies: [/^oc_session/iu],
    },
  },
  {
    name: 'Shopware',
    category: 'ecommerce',
    signals: {
      assets: [/\/bundles\/storefront\//iu, /shopware\.js/iu],
      html: [/data-shopware/iu, /shopware-storefront/iu],
    },
  },
  {
    name: 'Ecwid',
    category: 'ecommerce',
    signals: {
      assets: [/app\.ecwid\.com/iu],
      globals: [/\becwid\b/iu],
    },
  },
  {
    name: 'VTEX',
    category: 'ecommerce',
    signals: {
      assets: [/vtexassets\.com/iu],
      html: [/vtex\.com/iu],
    },
  },
  {
    name: 'Tiendanube / Nuvemshop',
    category: 'ecommerce',
    signals: {
      assets: [/tiendanube\.com/iu, /nuvemshop\.com/iu],
      html: [/tiendanube/iu, /nuvemshop/iu],
    },
  },

  // PAYMENTS
  {
    name: 'Stripe',
    category: 'payments',
    signals: {
      assets: [/^https?:\/\/js\.stripe\.com\//iu, /m\.stripe\.network/iu],
      html: [/js\.stripe\.com\/v3/iu],
      globals: [/^Stripe$/u],
    },
  },
  {
    name: 'PayPal',
    category: 'payments',
    signals: {
      assets: [/paypal\.com\/sdk\/js/iu, /paypalobjects\.com/iu],
      globals: [/\bpaypal\b/iu],
    },
  },
  {
    name: 'Square',
    category: 'payments',
    signals: {
      assets: [/squareup\.com/iu, /square\.site/iu],
    },
  },
  {
    name: 'Adyen',
    category: 'payments',
    signals: {
      assets: [/checkoutshopper-live\.adyen\.com/iu, /adyen\.com/iu],
      globals: [/\bAdyenCheckout\b/iu],
    },
  },
  {
    name: 'Braintree',
    category: 'payments',
    signals: {
      assets: [/js\.braintreegateway\.com/iu],
      globals: [/\bbraintree\b/iu],
    },
  },
  {
    name: 'Paddle',
    category: 'payments',
    signals: {
      assets: [/cdn\.paddle\.com/iu],
      globals: [/\bPaddle\b/iu],
    },
  },
  {
    name: 'Klarna',
    category: 'payments',
    signals: {
      assets: [/klarna\.com/iu],
      globals: [/\bKlarna\b/iu],
    },
  },
  {
    name: 'Mercado Pago',
    category: 'payments',
    signals: {
      assets: [/sdk\.mercadopago\.com/iu, /mercadopago\.com/iu],
      globals: [/\bMercadoPago\b/iu],
    },
  },
  {
    name: 'PayU',
    category: 'payments',
    signals: {
      assets: [/payu\.com/iu],
    },
  },
  {
    name: 'dLocal',
    category: 'payments',
    signals: {
      assets: [/dlocal\.com/iu],
    },
  },

  // CHAT AND SUPPORT
  {
    name: 'Intercom',
    category: 'chatAndSupport',
    signals: {
      assets: [/widget\.intercom\.io/iu, /js\.intercomcdn\.com/iu],
      globals: [/^Intercom$/u],
    },
  },
  {
    name: 'Zendesk',
    category: 'chatAndSupport',
    signals: {
      assets: [/static\.zdassets\.com/iu, /ekr\.zdassets\.com/iu],
      globals: [/\bzE\b/iu],
    },
  },
  {
    name: 'Crisp',
    category: 'chatAndSupport',
    signals: {
      assets: [/client\.crisp\.chat/iu],
      globals: [/\$crisp/iu],
    },
  },
  {
    name: 'Tawk.to',
    category: 'chatAndSupport',
    signals: {
      assets: [/embed\.tawk\.to/iu],
      globals: [/\bTawk_API\b/iu],
    },
  },
  {
    name: 'Drift',
    category: 'chatAndSupport',
    signals: {
      assets: [/js\.driftt\.com/iu],
      globals: [/\bdrift\b/iu],
    },
  },
  {
    name: 'HubSpot Chat',
    category: 'chatAndSupport',
    signals: {
      assets: [/js\.hs-scripts\.com/iu],
      globals: [/\bHubSpotConversations\b/iu],
    },
  },
  {
    name: 'Freshchat',
    category: 'chatAndSupport',
    signals: {
      assets: [/wchat\.freshchat\.com/iu],
      globals: [/\bfreshchat\b/iu],
    },
  },
  {
    name: 'LiveChat',
    category: 'chatAndSupport',
    signals: {
      assets: [/cdn\.livechatinc\.com/iu],
      globals: [/\bLiveChatWidget\b/iu],
    },
  },
  {
    name: 'Tidio',
    category: 'chatAndSupport',
    signals: {
      assets: [/code\.tidio\.co/iu],
      globals: [/\btidioChatApi\b/iu],
    },
  },
  {
    name: 'Gorgias',
    category: 'chatAndSupport',
    signals: {
      assets: [/config\.gorgias\.io/iu, /gorgias\.chat/iu],
      globals: [/^Gorgias$/u],
    },
  },

  // FONT PROVIDERS
  {
    name: 'Google Fonts',
    category: 'fontProviders',
    signals: {
      assets: [/fonts\.googleapis\.com/iu, /fonts\.gstatic\.com/iu],
    },
  },
  {
    name: 'Adobe Fonts',
    category: 'fontProviders',
    signals: {
      assets: [/use\.typekit\.net/iu, /p\.typekit\.net/iu],
    },
  },
  {
    name: 'Bunny Fonts',
    category: 'fontProviders',
    signals: {
      assets: [/fonts\.bunny\.net/iu],
    },
  },
  {
    name: 'Font Awesome',
    category: 'fontProviders',
    signals: {
      assets: [
        /kit\.fontawesome\.com/iu,
        /use\.fontawesome\.com/iu,
        /fontawesome\.com\/releases/iu,
      ],
      html: [/\bfa-(?:solid|regular|light|thin|duotone|brands)\b/u],
    },
  },

  // MAPS
  {
    name: 'Google Maps',
    category: 'maps',
    signals: {
      assets: [/maps\.googleapis\.com/iu, /maps\.google\.com/iu],
      globals: [/\bgoogle\.maps\b/iu],
    },
  },
  {
    name: 'Mapbox',
    category: 'maps',
    signals: {
      assets: [/api\.mapbox\.com/iu],
      globals: [/\bmapboxgl\b/iu],
    },
  },
  {
    name: 'Leaflet',
    category: 'maps',
    signals: {
      assets: [/leaflet(?:\.src)?(?:\.min)?\.js/iu, /leaflet(?:\.min)?\.css/iu],
      html: [/leaflet-container/iu],
      globals: [/\bL\.map\b/iu],
    },
  },
  {
    name: 'MapLibre',
    category: 'maps',
    signals: {
      assets: [/maplibre-gl/iu],
      globals: [/\bmaplibregl\b/iu],
    },
  },
  {
    name: 'HERE Maps',
    category: 'maps',
    signals: {
      assets: [/js\.api\.here\.com/iu],
      globals: [/\bH\.service\b/iu],
    },
  },
  {
    name: 'Bing Maps',
    category: 'maps',
    signals: {
      assets: [/bing\.com\/api\/maps/iu],
      globals: [/\bMicrosoft\.Maps\b/iu],
    },
  },
  {
    name: 'MapTiler',
    category: 'maps',
    signals: {
      assets: [/api\.maptiler\.com/iu],
    },
  },

  // VIDEO PLAYERS AND PLATFORMS
  {
    name: 'YouTube',
    category: 'videoPlayers',
    signals: {
      html: [/youtube\.com\/embed/iu, /youtube-nocookie\.com/iu],
      assets: [/youtube\.com\/iframe_api/iu, /youtube-nocookie\.com/iu],
      globals: [/\bYT\.Player\b/iu],
    },
  },
  {
    name: 'Vimeo',
    category: 'videoPlayers',
    signals: {
      html: [/player\.vimeo\.com\/video/iu],
      assets: [/player\.vimeo\.com/iu],
      globals: [/\bVimeo\.Player\b/iu],
    },
  },
  {
    name: 'Wistia',
    category: 'videoPlayers',
    signals: {
      html: [/wistia_async_/iu, /fast\.wistia\.com/iu],
      assets: [/fast\.wistia\.com/iu, /embed\.wistia\.com/iu],
    },
  },
  {
    name: 'JW Player',
    category: 'videoPlayers',
    signals: {
      assets: [/jwplayer\.com/iu, /jwpsrv\.com/iu],
      globals: [/\bjwplayer\b/iu],
    },
  },
  {
    name: 'Brightcove',
    category: 'videoPlayers',
    signals: {
      assets: [/players\.brightcove\.net/iu],
      globals: [/\bvideojs\b/iu],
    },
  },
  {
    name: 'Video.js',
    category: 'videoPlayers',
    signals: {
      assets: [/video\.js/iu],
      html: [/video-js/iu],
      globals: [/\bvideojs\b/iu],
    },
  },
  {
    name: 'Mux',
    category: 'videoPlayers',
    signals: {
      assets: [/mux\.com/iu, /mux-video/iu],
      html: [/<mux-player/iu],
    },
  },
] as const

export const PUBLIC_FILE_CANDIDATES = [
  {
    name: 'Security',
    paths: ['/.well-known/security.txt', '/security.txt'],
    description: 'Security vulnerability disclosure information',
    reference: 'https://securitytxt.org/',
  },
  {
    name: 'Robots',
    paths: ['/robots.txt'],
    description: 'Contains crawler rules for search engines and bots',
    reference: 'https://developer.mozilla.org/en-US/docs/Glossary/Robots.txt',
  },
  {
    name: 'Manifest',
    paths: ['/manifest.json', '/manifest.webmanifest', '/site.webmanifest'],
    description: 'Web app manifest',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest',
  },
  {
    name: 'Assetlinks',
    paths: ['/.well-known/assetlinks.json'],
    description: 'Android Digital Asset Links',
    reference: 'https://developers.google.com/digital-asset-links/v1/getting-started',
  },
  {
    name: 'Apple App Site Association',
    paths: ['/apple-app-site-association', '/.well-known/apple-app-site-association'],
    description: 'Apple Universal Links and app association',
    reference: 'https://developer.apple.com/documentation/xcode/supporting-associated-domains',
  },
  {
    name: 'Ads',
    paths: ['/ads.txt'],
    description: 'Authorized digital advertising sellers',
    reference: 'https://iabtechlab.com/ads-txt/',
  },
  {
    name: 'App ads',
    paths: ['/app-ads.txt'],
    description: 'Authorized app advertising sellers',
    reference: 'https://iabtechlab.com/app-ads-txt/',
  },
  {
    name: 'OpenSearch',
    paths: ['/opensearch.xml'],
    description: 'OpenSearch description document',
    reference: 'https://opensearch.org/',
  },
  {
    name: 'LLMs',
    paths: ['/llms.txt'],
    description: 'Machine-readable information for language models',
    reference: 'https://llmstxt.org/',
  },
  {
    name: 'Humans',
    paths: ['/humans.txt'],
    description: 'Website credits and team information',
    reference: 'https://humanstxt.org/',
  },
  {
    name: 'Feed',
    paths: ['/feed', '/feed.xml', '/rss', '/rss.xml', '/atom', '/atom.xml'],
    description: 'RSS feed',
    reference: 'https://developer.mozilla.org/en-US/docs/Web/RSS',
  },
  {
    name: 'Change Password',
    paths: ['/.well-known/change-password'],
    description: 'Standardized password-change discovery URI',
    reference: 'https://www.w3.org/TR/change-password-url/',
  },
  {
    name: 'Traffic Advice',
    paths: ['/.well-known/traffic-advice'],
    description: 'Traffic advice resource for supporting clients',
    reference: 'https://wicg.github.io/traffic-advice/',
  },
] as const

export const SCAN = {
  queries: {
    create: 'scan-create',
  },
  expirationTime: {
    pending: 60 * 60 * 2, // two hours
    success: 60 * 60 * 24, // one day
    failure: 60 * 60 * 2, // two hours
  },
  events: {
    canceled: 'canceled',
    error: 'error',
    http: 'http',
    metadata: 'metadata',
    publicFiles: 'public-files',
    techStack: 'tech-stack',
    style: 'style',
    content: 'content',
    accessibility: 'accessibility',
    security: 'security',
    infrastructure: 'infrastructure',
    screenshot: 'screenshot',
    completed: 'completed',
  },
  errors: {
    forbidden: {
      ...ERRORS_HTTP.forbidden,
      message: 'You do not have permission to perform this action',
    },
    rateLimited: {
      ...ERRORS_HTTP.tooManyRequests,
      message: 'You have reached the maximum number of allowed scans per day',
    },
    documentTooLarge: {
      ...ERRORS_HTTP.badGateway,
      message: 'The document is too large to be processed',
    },
    transferBudgetExceeded: {
      ...ERRORS_HTTP.badGateway,
      message: 'The transfer budget has been exceeded',
    },
    queueFull: {
      ...ERRORS_HTTP.serviceUnavailable,
      message: 'The scan queue is currently at maximum capacity. Please try again later',
    },
    notFound: {
      ...ERRORS_HTTP.notFound,
      message: 'The scan was not found or has expired',
    },
    streamClosed: {
      ...ERRORS_HTTP.badGateway,
      message: 'The stream closed before the scan completed',
    },
    tooManyRedirects: {
      ...ERRORS_HTTP.badGateway,
      message: 'The website has too many redirects to get the content of the page',
    },
    requestLimitReached: {
      ...ERRORS_HTTP.tooManyRequests,
      message: 'The page exceeded the maximum number of allowed requests',
    },
    internalError: {
      ...ERRORS_HTTP.serverError,
      message: 'An internal server error occurred while processing the scan request',
    },
    insecureRedirect: {
      ...ERRORS_HTTP.badGateway,
      message: 'The website attempted to redirect to a non-HTTPS URL',
    },
    navigationFailed: {
      ...ERRORS_HTTP.badGateway,
      message: 'The navigation to the page failed because the server did not respond',
    },
    urlBlockedByRobots: {
      ...ERRORS_HTTP.forbidden,
      message: 'The requested URL is disallowed by robots.txt',
    },

    robotsTooManyRedirects: {
      ...ERRORS_HTTP.badGateway,
      message: 'The robots.txt resource exceeded the maximum redirect limit',
    },

    robotsRedirectLoop: {
      ...ERRORS_HTTP.badGateway,
      message: 'The robots.txt resource contains a redirect loop',
    },

    robotsInsecureRedirect: {
      ...ERRORS_HTTP.badGateway,
      message: 'The robots.txt resource redirected to a non-HTTPS URL',
    },

    robotsInvalidResponse: {
      ...ERRORS_HTTP.badGateway,
      message: 'The robots.txt resource returned an unsupported or invalid response',
    },

    robotsUnreachable: {
      ...ERRORS_HTTP.serviceUnavailable,
      message: 'The robots.txt resource is unreachable',
    },

    robotsRateLimited: {
      ...ERRORS_HTTP.tooManyRequests,
      message: 'The robots.txt request rate-limited',
    },

    robotsTimeout: {
      ...ERRORS_HTTP.gatewayTimeout,
      message: 'The robots.txt request timed out',
    },
  } satisfies Record<string, ErrorHttp>,
  success: {
    get: {
      ...SUCCESS_HTTP.ok,
      message: 'Scan report retrieved successfully',
    },
    create: {
      ...SUCCESS_HTTP.created,
      message: 'Scan created successfully',
    },
  } satisfies Record<string, SuccessHttp>,
} as const

export type ScanStatus = 'pending' | 'running' | 'completed' | 'failed'

export type ScanEvent = (typeof SCAN.events)[keyof typeof SCAN.events]

export interface ScanConsoleMessage {
  message: string | null
  source: string | null
  line: number | null
  column: number | null
  count: number
}

export interface ScanDnsMxRecord {
  exchange: string
  priority: number
}

export interface ScanDnsCaaRecord {
  critical: number
  tag: string
  value: string
}

export interface ScanDnsEmailAuthSummary {
  spf: {
    present: boolean
    record: string | null
    policy: string | null
  }
  dkim: {
    present: boolean
    selectorsChecked: string[]
    recordsFound: string[]
  }
  dmarc: {
    present: boolean
    record: string | null
    policy: string | null
  }
}

export interface ScanDnsAnalysisData {
  host: string
  records: {
    a: string[]
    aaaa: string[]
    ns: string[]
    mx: ScanDnsMxRecord[]
    caa: ScanDnsCaaRecord[]
  }
  dnssec: {
    enabled: boolean
    adFlag: boolean | null
    hasDnskey: boolean | null
    hasDs: boolean | null
  }
  emailAuth: ScanDnsEmailAuthSummary
  hasWildcardRecord: boolean | null
}

export interface ScanInfrastructureData {
  ipAddress: string | null
  tls: {
    issuer: string | null
    subjectName: string | null
    protocol: string | null
    validFrom: string | null
    validTo: string | null
  }
  dns: ScanDnsAnalysisData
}

export interface MisusedElementDetail {
  id: string | null
  tag: string
  dataSlot: string | null
  html: string | null
}

export interface FailedRequest {
  url: string
  method: string
  error: string
}

export interface HttpError {
  url: string
  method: string
  status: number
  statusText: string
  error: string
}

export interface ScanPageError {
  url: string | null
  method: string | null
  resourceType: string | null
  message: string | null
}

export type ResourceType =
  | 'document'
  | 'font'
  | 'image'
  | 'stylesheet'
  | 'script'
  | 'media'
  | 'fetch'
  | 'manifest'
  | (string & {})

export type ScanAccesibilityImpact = 'critical' | 'serious' | 'moderate' | 'minor' | null

export interface TwitterMetadata {
  card: 'summary_large_image' | 'summary' | 'app' | 'player' | (string & {}) | null
  title: string | null
  description: string | null
  site: string | null
  creator: string | null
  imageUrl: string | null
  playerUrl: string | null
  playerWidth: number | null
  playerHeight: number | null
}

export interface OpenGraphMetadata {
  title: string | null
  description: string | null
  type: string | null
  url: string | null
  siteName: string | null
  locale: string | null
  imageUrl: string | null
  videoUrl: string | null
}

export interface BasicMetadata {
  title: string | null
  description: string | null
  generator: string | null
  robots: string | null
  viewport: string | null
}

export interface IconsMetadata {
  favicon: string | null
  faviconDark: string | null
  appleTouch: string | null
}

export interface ScanReport {
  http: {
    normalizedUrl: string
    finalUrl: string
    inputHost: string
    finalHost: string
    redirectChain: {
      from: string
      to: string
      statusCode: number | null
    }[]
    isCompressed: boolean
    contentEncoding: string | null
    isCached: boolean
    cacheControl: string | null
    scannerUserAgent: string
    isSubdomain: boolean
    transferSize: number | null
    totalTransferredBytes: number
    ttfbMs: number | null
    totalRequests: number
    capturedRequestsCount: number
    resourceBreakdown: {
      type: ResourceType
      count: number
      transferredBytes: number | null
    }[]
    partyBreakdown: {
      firstParty: number
      thirdParty: number
    }
    largestResources: {
      name: string
      transferSize: number | null
    }[]
    failedRequests: FailedRequest[]
    httpErrors: HttpError[]
    pageErrors: ScanPageError[]
    inlineCssBytes: number
    inlineJsBytes: number
  }
  // robots: {
  //   url: string | null
  //   resolvedUrl: string | null
  //   statusCode: number
  //   availability: 'available' | 'unavailable'
  //   isTruncated: boolean
  //   redirectCount: number
  //   redirects: {
  //     from: string
  //     to: string
  //     statusCode: number
  //   }[]
  //   decision: 'allowed-by-robots-rules' | 'allowed-by-no-robots'
  //   matchingRuleLine: number | null
  //   sitemaps: string[]
  // }
  metadata: {
    document: {
      htmlLang: string | null
      htmlDir: string | null
    }
    basic: BasicMetadata
    canonical: {
      url: string | null
      hasHreflangRels: boolean
    }
    openGraph: OpenGraphMetadata

    twitter: TwitterMetadata

    // the one from tags in head
    robots: {
      content: string | null

      googlebot: string | null
      bingbot: string | null
      slurp: string | null
      otherBots: string | null
    }

    // as a recommendation to have preconnect links to some services
    hasPreconnectLinks: boolean
    // as a recommendation to have preloaded resources
    hasPreloadLinks: boolean

    // from the html tag
    manifestUrl: string | null

    icons: IconsMetadata
    // only the @types without the at prefix
    jsonLdTypes: string[]
    // only in the head, any of the above
    duplicated: {
      attribute: string
      count: number
    }[]
  }
  publicFiles: {
    existing: string[]
    missing: string[]
  }
  techStack: {
    cms: string[]
    frameworksAndLibraries: string[]
    uiFrameworks: string[]
    hostingAndCdn: string[]
    webServers: string[]
    abTesting: string[]
    languagesAndRuntimes: string[]
    analytics: string[]
    tagManagers: string[]
    advertising: string[]
    consentManagers: string[]
    ecommerce: string[]
    payments: string[]
    chatAndSupport: string[]
    fontProviders: string[]
    maps: string[]
    videoPlayers: string[]
  }
  style: {
    themeColor: string | null
    colorScheme: string | null
    fontFamilies: {
      family: string
      usageCharacters: number
      usagePercentage: number
      stacks: string[]
    }[]
    colors: {
      text: string[]
      background: string[]
      border: string[]
    }
    typography: {
      fontSizes: {
        value: string
        usageCharacters: number
      }[]
      fontWeights: {
        value: string
        usageCharacters: number
      }[]
      lineHeights: {
        value: string
        usageCharacters: number
      }[]
    }
  }
  content: {
    cookieConsent: boolean

    indexability: {
      indexable: boolean

      provider: 'google'

      indexed: boolean
    }

    headings: {
      skippedLevels: number[]
      empty: number
    }

    contacts: {
      emails: string[]
      phones: string[]
    }

    htmlQuality: {
      duplicateIds: {
        elements: string[]
        id: string
      }[]

      isMinified: boolean

      textToHtmlRatio: number

      inlineStyles: {
        value: string
        target: {
          tag: string
          id: string | null
          class: string | null
          dataSlot: string | null
        }
      }[]

      framesCount: {
        iframes: number
        frames: number
        framesets: number
      }

      obsoleteElements: string[]

      misusedElements: {
        [k: string]: {
          id: string | null
          tag: string
          dataSlot: string | null
          html: string | null
        }[]
      }
    }

    metrics: {
      wordCount: number
      paragraphCount: number
      averageWordsPerParagraph: number
      readingTimeMinutes: number

      hasLoremIpsum: boolean

      duplicatedParagraphs: {
        content: string
        count: number
      }[]
    }
    links: {
      empty: number
      missingHref: number
    }

    images: {
      lazyLoaded: number
      formats: {
        [k: string]: number
      }[]
    }
    videos: {
      formats: {
        [k: string]: number
      }[]
    }
  }
  accessibility: {
    engine: string
    version: string | null
    status: 'completed' | 'failed'
    violations: {
      id: string
      impact: ScanAccesibilityImpact
      description: string | null
      help: string | null
      helpReferenceUrl: string | null
      nodes: {
        target: string[]
        impact: ScanAccesibilityImpact
        html: string | null
        failureSummary: string | null
      }[]
    }[]
    passes: {
      id: string | null
      description: string | null
      help: string | null
    }[]

    incomplete: {
      id: string | null
      impact: string | null
      description: string | null
      help: string | null
      nodes: {
        target: string[]
        html: string | null
        failureSummary: string | null
      }[]
    }[]
  }
  security: {
    exposedHeaders: string[]

    // only check if present and valid
    hasCorsPolicyHeaders: boolean

    // if there was any http url included in the html or request in http and show each in the array
    httpUrls: string[]

    missingHeaders: string[]

    insecureForms: {
      id: string | null
      type: string | null
    }[]

    // the ones that don't have rel="noopener" and rel="noreferrer" in external links with target="_blank"
    insecureExternalLinks: string[]

    consoleErrors: ScanConsoleMessage[]
    consoleWarnings: ScanConsoleMessage[]

    waf: {
      present: boolean
      // based on a list
      providers: string[]
    }

    noExploitPayloadsSent: boolean
    noPortScanningPerformed: boolean
  }

  infrastructure: {
    ipAddress: string | null

    tls: {
      issuer: string | null
      subjectName: string | null
      protocol: string | null
      validFrom: string | null
      validTo: string | null
    }
    dns: ScanDnsAnalysisData
  }
  screenshotUrl: string | null
}

export interface Scan {
  id: string
  url: string
  status: ScanStatus
  report: ScanReport | null
  error: string | null
  createdAt: string
  updatedAt: string
}
