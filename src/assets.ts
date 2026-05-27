const takoyakiImg = '/src/assets/images/takoyaki_1779263495455.png';
const yakisobaImg = '/src/assets/images/yakisoba_1779263512904.png';
const kakigoriImg = '/src/assets/images/kakigori_1779263534708.png';
const taiyakiImg = '/src/assets/images/taiyaki_1779263551421.png';

export const defaultImages: Record<string, string> = {
  "default-takoyaki": takoyakiImg,
  "default-yakisoba": yakisobaImg,
  "default-kakigori": kakigoriImg,
  "default-taiyaki": taiyakiImg,
};

// Simple utility function to resolve a dish image URL
export function resolveDishImage(imageUrl: string): string {
  if (imageUrl in defaultImages) {
    return defaultImages[imageUrl];
  }
  // If it's a relative asset name without directory, fallback
  if (imageUrl === "takoyaki" || imageUrl === "default-takoyaki") return defaultImages["default-takoyaki"];
  if (imageUrl === "yakisoba" || imageUrl === "default-yakisoba") return defaultImages["default-yakisoba"];
  if (imageUrl === "kakigori" || imageUrl === "default-kakigori") return defaultImages["default-kakigori"];
  if (imageUrl === "taiyaki" || imageUrl === "default-taiyaki") return defaultImages["default-taiyaki"];
  
  // Return input directly if it's an online HTTP/HTTPS link or base64 format or other path
  return imageUrl;
}
