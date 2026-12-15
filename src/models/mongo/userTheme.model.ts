import { Schema, model, type Document } from 'mongoose';

export const BACKGROUND_PATTERNS = [
  'dots',
  'grid',
  'stripes',
  'checker',
  'hearts',
  'stars',
  'leopard',
  'glitter',
  'cyber-grid',
  'scanlines',
  'circuit',
  'none',
] as const;

export const FONT_FAMILIES = [
  'Verdana, Tahoma, sans-serif',
  'Tahoma, sans-serif',
  '"Courier New", monospace',
  '"Comic Sans MS", cursive',
  'Georgia, serif',
] as const;

export type BackgroundPattern = (typeof BACKGROUND_PATTERNS)[number];

export interface IUserTheme extends Document {
  userId: string;
  customCss: string;
  backgroundPattern: BackgroundPattern;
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
  updatedAt: Date;
}

const userThemeSchema = new Schema<IUserTheme>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    customCss: { type: String, default: '' },
    backgroundPattern: {
      type: String,
      enum: BACKGROUND_PATTERNS,
      default: 'none',
    },
    musicUrl: { type: String, default: '' },
    backgroundColor: { type: String, default: '' },
    textColor: { type: String, default: '' },
    accentColor: { type: String, default: '' },
    linkColor: { type: String, default: '' },
    fontFamily: { type: String, default: '' },
    cardColor: { type: String, default: '' },
    cardTextColor: { type: String, default: '' },
    titleColor: { type: String, default: '' },
    titleTextColor: { type: String, default: '' },
    borderColor: { type: String, default: '' },
    pageColor: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: false, versionKey: false },
);

export const UserTheme = model<IUserTheme>('UserTheme', userThemeSchema);
