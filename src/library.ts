import { Repository } from './repository'

// The trusted dashboard reads one IndexedDB snapshot, independent of Chrome's
// message size limit. Only the service worker commits mutations.
export const library: Pick<Repository, 'all' | 'get'> = new Repository()
