import { User } from 'firebase/auth';

// Standard MD5 implementation for Gravatar
export const md5 = (s: string) => {
  const k = [0xd76aa478,0xe8c7b756,0x242070db,0xc1bdceee,0xf57c0faf,0x4787c62a,0xa8304613,0xfd469501,0x698098d8,0x8b44f7af,0xffff5bb1,0x895cd7be,0x6b901122,0xfd987193,0xa679438e,0x49b40821,0xf61e2562,0xc040b340,0x265e5a51,0xe9b6c7aa,0xd62f105d,0x02441453,0xd8a1e681,0xe7d3fbc8,0x21e1cde6,0xc33707d6,0xf4d50d87,0x455a14ed,0xa9e3e905,0xfcefa3f8,0x676f02d9,0x8d2a4c8a,0xfffa3942,0x8771f681,0x6d9d6122,0xfde5380c,0xa4beea44,0x4bdecfa9,0xf6bb4b60,0xbebfbc70,0x289b7ec6,0xeaa127fa,0xd4ef3085,0x04881d05,0xd9d4d039,0xe6db99e5,0x1fa27cf8,0xc4ac5665,0xf4292244,0x432aff97,0xab9423a7,0xfc93a039,0x655b59c3,0x8f0ccc92,0xffeff47d,0x85845dd1,0x6fa87e4f,0xfe2ce6e0,0xa3014314,0x4e0811a1,0xf7537e82,0xbd3af235,0x2ad7d2bb,0xeb86d391];
  const r = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  let h0=0x67452301, h1=0xefcdab89, h2=0x98badcfe, h3=0x10325476;
  let b = new TextEncoder().encode(s);
  let l = b.length, n = ((l+8)>>6)+1, m = new Uint32Array(n<<4);
  m.set(new Uint32Array(b.buffer)); m[l>>2] |= 0x80<<(8*(l&3)); m[(n<<4)-2] = l<<3;
  for(let i=0; i<n; i++) {
      let a=h0, b=h1, c=h2, d=h3, x=m.subarray(i<<4,(i+1)<<4);
      for(let j=0; j<64; j++) {
          let f, g;
          if(j<16) { f=d^(b&(c^d)); g=j; } else if(j<32) { f=c^(d&(b^c)); g=(5*j+1)%16; } else if(j<48) { f=b^c^d; g=(3*j+5)%16; } else { f=c^(b|~d); g=(7*j)%16; }
          let t=d; d=c; c=b; b=(b+((a+f+k[j]+x[g])<<(r[j])|(a+f+k[j]+x[g])>>>(32-r[j])))|0; a=t;
      } h0=(h0+a)|0; h1=(h1+b)|0; h2=(h2+c)|0; h3=(h3+d)|0;
  }
  return [h0,h1,h2,h3].map(v => v>>>0).map(v => v.toString(16).padStart(8,'0')).join('');
};

export const isValidProfilePhoto = (url?: string | null) => {
  if (!url) return false;
  if (url.includes('default-user')) return false;
  if (url.includes('silhouette')) return false;
  return true;
};

export const getProfilePhoto = (user: User | { photoURL?: string | null, email?: string | null, uid?: string } | null) => {
  if (!user) return null;
  
  // Check local cache for potentially non-truncated photo (from Firestore)
  if ('uid' in user && user.uid) {
    const cached = localStorage.getItem(`user_photo_${user.uid}`);
    if (cached) return cached;
  }
  
  if (isValidProfilePhoto(user.photoURL)) {
    // Standardize Google Photo Size
    return user.photoURL!.replace(/=s\d+-c$/, '=s128-c');
  }
  // Fallback to Gravatar for email users
  if (user.email) {
    return `https://www.gravatar.com/avatar/${md5(user.email.toLowerCase().trim())}?d=404&s=128`;
  }
  return null;
};
