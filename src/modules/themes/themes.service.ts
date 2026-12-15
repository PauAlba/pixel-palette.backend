import { AppError } from '../../utils/AppError.js';
import { sanitizeCss } from '../../utils/sanitizeCss.js';
import { findProfileById, findProfileWithCountsByUsername } from '../profiles/profiles.repository.js';
import { findThemeByUserId, upsertTheme, type UpsertThemeInput } from './themes.repository.js';
import { type IUserTheme } from '../../models/mongo/userTheme.model.js';
import { type UpsertThemeDto } from './themes.validator.js';

export async function getThemeByUsername(username: string): Promise<IUserTheme | null> {
  // Los temas se guardan en MongoDB con el id del usuario (users.id), no con el id del perfil.
  const profile = await findProfileWithCountsByUsername(username);
  if (!profile) throw new AppError('Profile not found', 404);

  return findThemeByUserId(profile.user_id);
}

export async function putTheme(userId: string, dto: UpsertThemeDto): Promise<IUserTheme> {
  const profile = await findProfileById(userId);
  if (!profile) throw new AppError('Profile not found', 404);

  const sanitized = sanitizeCss(dto.customCss);

  const input: UpsertThemeInput = {
    customCss: sanitized,
    backgroundPattern: dto.backgroundPattern,
    musicUrl: dto.musicUrl,
    backgroundColor: dto.backgroundColor,
    textColor: dto.textColor,
    accentColor: dto.accentColor,
    linkColor: dto.linkColor,
    fontFamily: dto.fontFamily,
    cardColor: dto.cardColor,
    cardTextColor: dto.cardTextColor,
    titleColor: dto.titleColor,
    titleTextColor: dto.titleTextColor,
    borderColor: dto.borderColor,
    pageColor: dto.pageColor,
  };

  return upsertTheme(userId, input);
}
