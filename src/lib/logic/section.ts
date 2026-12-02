import type { Collections } from "$lib/types/client";
import type { Snippet } from "svelte";

type UnitValue = `${number}px` | `${number}em` | `${number}rem` | `${number}%`;

type InViewParams = {
    trigger?: Partial<{ start: UnitValue; end: UnitValue }>;
    distance?: UnitValue;
};

export type SectionProps = {
    tag?: 'section' | 'header' | 'footer';
    viewTimeline?: InViewParams;
    once?: boolean;
    rootMargin?: UnitValue;
    class?: string;
    children: Snippet;
    content?: Partial<Collections.Section>
    id?: string;
    ref?: HTMLElement | null;
};

// ViewTimeline
export const inViewDefaults: InViewParams = {
    distance: '2.5rem',
    trigger: { start: '12.5rem', end: '10rem' }
};

const translate = (distance: UnitValue) => {
    return {
        in: {
            opacity: [0, 1],
            transform: [`translateY(${distance})`, `translateY(0)`]
        },
        out: {
            opacity: [1, 0],
            transform: [`translateY(0px)`, `translateY(-${distance})`]
        }
    };
};

// Firefox rejects font-relative units (rem, em) in Element.animate() ranges
const toAbsolute = (value: UnitValue, node: HTMLElement) => {
    const match = value.match(/^(-?[\d.]+)(r?em)$/);
    if (!match) return value;
    const reference = match[2] === 'rem' ? document.documentElement : node;
    return `${parseFloat(match[1]) * parseFloat(getComputedStyle(reference).fontSize)}px`;
};

export const inView = (node: HTMLElement, params: Partial<InViewParams> = inViewDefaults) => {
    if (!('ViewTimeline' in window)) {
        return;
    }
    // @ts-expect-error ViewTimeline is still not very supported
    const timeline = new ViewTimeline({
        subject: node,
        axis: 'block'
    });

    const { distance, trigger } = {
        ...inViewDefaults,
        ...params
    };

    node.animate(translate(distance!).in, {
        fill: 'forwards',
        timeline,
        // @ts-expect-error Rangestart not yet typed
        rangeStart: 'entry 0%',
        rangeEnd: `cover ${toAbsolute(trigger!.start!, node)}`,
    });

    node.animate(translate(distance!).out, {
        fill: 'forwards',
        timeline,
        // @ts-expect-error Rangestart not yet typed
        rangeStart: `cover calc(100% - ${toAbsolute(trigger!.end!, node)})`,
        rangeEnd: 'exit 100%'
    });
};

