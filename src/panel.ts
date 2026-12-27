import {
  BADGE_STYLES,
  BAR_STYLES,
  DOT_COLORS,
  LABEL_ICON_PATHS,
} from './labelStyles'
import { ACHIEVEMENT_NAMES, NO_LABEL, SEVERITY_LABELS } from './labelTexts'
import styles from './panel.css?inline'
import { PIP_COUNT, getPips } from './pips'
import { SEVERITIES, getLabelKind } from './rowRating'
import type { RowRating, Severity, SeverityCounts } from './rowRating'

const SVG = 'http://www.w3.org/2000/svg'

/** In the bar's own units, stretched to its width. */
const PIP = { width: 0.82, height: 10, bodyHeight: 7.2 }

type ElementOptions = {
  className?: string
  attributes?: Record<string, string>
  children?: (Node | string)[]
}

const fillElement = <T extends Element>({
  element,
  className,
  attributes = {},
  children = [],
}: ElementOptions & { element: T }): T => {
  if (className) element.setAttribute('class', className)
  Object.entries(attributes).forEach(([name, value]) =>
    element.setAttribute(name, value),
  )
  // As text, never as HTML.
  element.append(...children)
  return element
}

const createHtml = <T extends keyof HTMLElementTagNameMap>({
  tag,
  ...options
}: ElementOptions & { tag: T }): HTMLElementTagNameMap[T] =>
  fillElement({ element: document.createElement(tag), ...options })

const createSvg = <T extends keyof SVGElementTagNameMap>({
  tag,
  ...options
}: ElementOptions & { tag: T }): SVGElementTagNameMap[T] =>
  fillElement({ element: document.createElementNS(SVG, tag), ...options })

const BADGE_SIZES = {
  sm: { body: 'h-6 text-xs', icon: 'w-6', svg: 'size-3', text: 'px-2' },
  md: { body: 'h-7.5', icon: 'w-7.5', svg: 'size-3.75', text: 'px-2.75' },
}

const createBadge = ({
  rating,
  size,
}: {
  rating: RowRating
  size: keyof typeof BADGE_SIZES
}): HTMLElement => {
  const sizes = BADGE_SIZES[size]
  const kind = getLabelKind(rating)
  const label =
    rating.status === 'rated'
      ? SEVERITY_LABELS[rating.severity]
      : NO_LABEL[rating.status].label
  const icon = createSvg({
    tag: 'svg',
    className: sizes.svg,
    attributes: { viewBox: '0 0 16 16', 'aria-hidden': 'true' },
    children: [
      createSvg({
        tag: 'path',
        attributes: {
          d: LABEL_ICON_PATHS[kind],
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '2',
        },
      }),
    ],
  })
  return createHtml({
    tag: 'span',
    className: `inline-flex shrink-0 items-stretch overflow-hidden rounded-sm font-sans font-bold whitespace-nowrap ${sizes.body} ${BADGE_STYLES[kind].body}`,
    children: [
      createHtml({
        tag: 'span',
        className: `grid place-items-center ${sizes.icon} ${BADGE_STYLES[kind].icon}`,
        children: [icon],
      }),
      createHtml({
        tag: 'span',
        className: `flex items-center ${sizes.text}`,
        children: [label],
      }),
    ],
  })
}

type Reason = {
  severity: Severity | null
  /** Stands out, at the start. */
  strong: string
  rest: string
}

/** Makes the number a reason starts with stand out: "8 achievements". */
const toReason = ({
  severity,
  reason,
}: {
  severity: Severity
  reason: string
}): Reason => {
  const strong = reason.match(/^[\d,]+ (?:[\w-]+ )?achievements?\b/)?.[0] ?? ''
  return { severity, strong, rest: reason.slice(strong.length) }
}

const getReasons = (rating: RowRating): Reason[] => {
  if (rating.status === 'checking') return []
  if (rating.status === 'unknown')
    return [
      { severity: null, strong: 'No achievement data', rest: ' for this game' },
    ]
  if (rating.status !== 'rated')
    return [
      { severity: null, strong: '', rest: NO_LABEL[rating.status].reason },
    ]
  if (rating.flags.length === 0)
    return [{ severity: 'ok', strong: 'Nothing flagged', rest: '' }]
  return rating.flags.map(toReason)
}

const createReasons = (reasons: Reason[]): HTMLElement =>
  createHtml({
    tag: 'ul',
    className: 'flex flex-col gap-1.25',
    children: reasons.map(({ severity, strong, rest }) =>
      createHtml({
        tag: 'li',
        className: 'flex items-baseline gap-2.5',
        children: [
          createHtml({
            tag: 'span',
            className: `size-2 shrink-0 ${severity ? DOT_COLORS[severity] : 'bg-placeholder'}`,
            attributes: { 'aria-hidden': 'true' },
          }),
          createHtml({
            tag: 'span',
            children: [
              createHtml({
                tag: 'strong',
                className: 'font-bold text-ink',
                children: [strong],
              }),
              rest,
            ],
          }),
        ],
      }),
    ),
  })

const formatCounts = (counts: SeverityCounts): string =>
  SEVERITIES.filter((severity) => counts[severity] > 0)
    .map((severity) => `${counts[severity]} ${ACHIEVEMENT_NAMES[severity]}`)
    .join(', ')

const createPip = ({
  index,
  height,
  className,
}: {
  index: number
  height: number
  className: string
}): SVGElement =>
  createSvg({
    tag: 'rect',
    className,
    attributes: {
      x: String(index),
      width: String(PIP.width),
      height: String(height),
    },
  })

/** `null` while the counts aren't known. */
const createBar = (counts: SeverityCounts | null): SVGElement =>
  createSvg({
    tag: 'svg',
    className: `h-3 w-full ${counts ? '' : 'animate-pulse motion-reduce:animate-none'}`,
    attributes: {
      viewBox: `0 0 ${PIP_COUNT} ${PIP.height}`,
      preserveAspectRatio: 'none',
      ...(counts
        ? { role: 'img', 'aria-label': `Achievements: ${formatCounts(counts)}` }
        : { 'aria-hidden': 'true' }),
    },
    children: counts
      ? getPips(counts).flatMap((severity, index) => [
          createPip({
            index,
            height: PIP.height,
            className: BAR_STYLES[severity].edge,
          }),
          createPip({
            index,
            height: PIP.bodyHeight,
            className: BAR_STYLES[severity].body,
          }),
        ])
      : Array.from({ length: PIP_COUNT }, (_, index) =>
          createPip({ index, height: PIP.height, className: 'fill-neutral' }),
        ),
  })

/** In a shadow root, so the page's styles and ours don't reach each other. */
const createHost = (content: HTMLElement): HTMLElement => {
  const host = createHtml({ tag: 'div' })
  host
    .attachShadow({ mode: 'open' })
    .append(createHtml({ tag: 'style', children: [styles] }), content)
  return host
}

/** The label, the reasons, how the achievements split and a link. */
export const createPanel = ({
  rating,
  url,
}: {
  rating: RowRating
  /** The game's page on our site. `null` when it couldn't be read. */
  url: string | null
}): HTMLElement => {
  const reasons = getReasons(rating)
  const header = createHtml({
    tag: 'div',
    className: 'flex items-center justify-between',
    children: [
      createBadge({ rating, size: 'md' }),
      createHtml({
        tag: 'span',
        className: 'text-base font-bold',
        children: ['SteamHuntList'],
      }),
    ],
  })
  const section = createHtml({
    tag: 'section',
    className:
      'mb-2 flex flex-col gap-3.5 bg-page p-4 text-left font-sans text-sm text-ink-muted',
    attributes: { 'aria-label': 'SteamHuntList' },
    children: [
      header,
      ...(reasons.length > 0 ? [createReasons(reasons)] : []),
      ...(rating.status === 'rated'
        ? [createBar(rating.achievementCounts)]
        : []),
      ...(rating.status === 'checking' ? [createBar(null)] : []),
      ...(rating.status === 'rated' && url
        ? [
            createHtml({
              tag: 'a',
              className:
                'self-start font-semibold text-link hover:text-link-hover',
              attributes: { href: url, target: '_blank', rel: 'noopener' },
              children: ['See every achievement'],
            }),
          ]
        : []),
    ],
  })
  return createHost(section)
}

/**
 * The label with a caption like Steam's own ("User tags:"), as "Hard" alone
 * would read as the game's difficulty. The reasons show on hover.
 */
export const createRowLabel = (rating: RowRating): HTMLElement => {
  const reasons = getReasons(rating).map(({ strong, rest }) => strong + rest)
  return createHost(
    createHtml({
      tag: 'div',
      className:
        'flex items-center gap-2 text-xs whitespace-nowrap text-ink-faint',
      attributes: { title: reasons.join('\n') },
      children: [
        // "Achievements: No achievements" would say it twice.
        ...(rating.status === 'noAchievements'
          ? []
          : [
              createHtml({
                tag: 'span',
                className: 'uppercase',
                children: ['Achievements:'],
              }),
            ]),
        createBadge({ rating, size: 'sm' }),
      ],
    }),
  )
}
