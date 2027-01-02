import type { BlogPost } from './index'

// Finished articles waiting for their turn. They show on this computer (npm run dev) but are left
// out of the live site. To publish one, move it to the top of newPosts.ts and set its date.
export const drafts: BlogPost[] = []
