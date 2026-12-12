import { clearTemporaryCookbook } from '../../favourites/services/favouriteStorage';
import { deleteFavouritePhotoFromDocuments } from '../../favourites/services/personalPhotoStorage';
import { forgetGuide } from '../../guide/guideStorage';
import { clearAuthTokens } from './secureTokenStorage';

export async function endSession(ownerId: number) {
  if (ownerId < 0) {
    await clearTemporaryCookbook(ownerId, deleteFavouritePhotoFromDocuments);
    await forgetGuide(ownerId);
  }
  await clearAuthTokens();
}
