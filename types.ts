
export interface ColorInfo {
  hex: string;
  name: string;
  usage: string;
}

export interface TypographyInfo {
  headerFont: string;
  bodyFont: string;
}

export interface LogoPrompts {
  primary: string;
  secondary: string[];
}

export interface BrandIdentity {
  colorPalette: ColorInfo[];
  typography: TypographyInfo;
  logoPrompts: LogoPrompts;
}

export interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}
