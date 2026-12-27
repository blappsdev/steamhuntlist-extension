import { answerPages } from './siteCalls'
import { showPanel } from './storePage'
import { watchWishlist } from './wishlistPage'

const start = (): void => {
  // Only Firefox runs this in the background too: see `firefoxManifest.ts`.
  if (location.protocol === 'moz-extension:') return answerPages()
  if (location.pathname.startsWith('/wishlist/')) return void watchWishlist()
  void showPanel()
}

start()
