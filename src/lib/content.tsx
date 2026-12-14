import content from 'virtual:content';
import type { Content } from '../types';

/** All site content, read from the Markdown files in /content at build time. */
export const useContent = (): Content => content;
