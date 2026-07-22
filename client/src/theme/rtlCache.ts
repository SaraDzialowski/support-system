import createCache from '@emotion/cache';
import { prefixer } from 'stylis';
import rtlPlugin from 'stylis-plugin-rtl';

/** Flips MUI/emotion-generated CSS for RTL (margins, paddings, text-align, …) so components author normally and read correctly in Hebrew. */
export const rtlCache = createCache({
  key: 'muirtl',
  stylisPlugins: [prefixer, rtlPlugin],
});
