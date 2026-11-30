declare const __GOOGLE_MAPS_API_KEY__: string;

export const GOOGLE_MAPS_API_KEY: string =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
  (typeof __GOOGLE_MAPS_API_KEY__ !== 'undefined' ? __GOOGLE_MAPS_API_KEY__ : '');

export const GYM_CONTACT = {
  businessName: 'MAXX FITNESS UNISEX GYM',
  phoneDisplay: '+91 97009 51746',
  phoneDial: '+919700951746',
  whatsappDigits: '919700951746',
  address: '1-7-19, Opp Nird Arch, Rajendranagar Mandal, Telangana 500030, Hyderabad, India',
  plusCode: '8CC2+VR Rajendranagar Mandal, Hyderabad, Telangana',
  directionsUrl:
    'https://www.google.com/maps/search/?api=1&query=MAXX+FITNESS+UNISEX+GYM+8CC2%2BVR+Rajendranagar+Mandal+Hyderabad',
};

export function buildWhatsAppUrl(rawDigits: string, message: string): string {
  const digits = rawDigits.replace(/[^0-9]/g, '') || GYM_CONTACT.whatsappDigits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
