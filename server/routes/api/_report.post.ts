import { defineHandler } from 'nitro';
import { passOn } from '../../glitchtip';

export default defineHandler((event) => passOn('envelope', event.req));
