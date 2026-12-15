import { UserTheme, BACKGROUND_PATTERNS, type IUserTheme } from '../../models/mongo/userTheme.model.js';

export interface UpsertThemeInput {
  customCss: string;
  backgroundPattern: string;
  musicUrl: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  linkColor: string;
  fontFamily: string;
  cardColor: string;
  cardTextColor: string;
  titleColor: string;
  titleTextColor: string;
  borderColor: string;
  pageColor: string;
}

export async function findThemeByUserId(userId: string): Promise<IUserTheme | null> {
  return UserTheme.findOne({ userId }).lean() as Promise<IUserTheme | null>;
}

export async function upsertTheme(
  userId: string,
  input: UpsertThemeInput,
): Promise<IUserTheme> {
  const pattern = BACKGROUND_PATTERNS.includes(
    input.backgroundPattern as (typeof BACKGROUND_PATTERNS)[number],
  )
    ? input.backgroundPattern
    : 'none';

  const doc = await UserTheme.findOneAndUpdate(
    { userId },
    {
      $set: {
        customCss: input.customCss,
        backgroundPattern: pattern,
        musicUrl: input.musicUrl,
        backgroundColor: input.backgroundColor,
        textColor: input.textColor,
        accentColor: input.accentColor,
        linkColor: input.linkColor,
        fontFamily: input.fontFamily,
        cardColor: input.cardColor,
        cardTextColor: input.cardTextColor,
        titleColor: input.titleColor,
        titleTextColor: input.titleTextColor,
        borderColor: input.borderColor,
        pageColor: input.pageColor,
        updatedAt: new Date(),
      },
    },
    { upsert: true, new: true },
  ).lean();
  return doc as unknown as IUserTheme;
}
