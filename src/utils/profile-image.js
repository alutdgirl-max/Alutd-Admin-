// ----------------------------------------------------------------------

/**
 * Resolve a displayable profile image URL from common API shapes:
 * - { profileImage: { imageUrl } }
 * - { profileImageUrl }
 * - { avatarUrl }
 * - profileImage as a plain string URL
 */
export function resolveProfileImageUrl(source) {
  if (!source) {
    return '';
  }

  if (typeof source === 'string') {
    return source;
  }

  const nested = source.profileImage;

  if (typeof nested === 'string' && nested) {
    return nested;
  }

  if (nested && typeof nested === 'object') {
    const nestedUrl = nested.imageUrl || nested.url || nested.src || '';
    if (nestedUrl) {
      return nestedUrl;
    }
  }

  return source.profileImageUrl || source.avatarUrl || source.imageUrl || '';
}
