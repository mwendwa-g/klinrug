import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#0F4C5C',
          borderRadius: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#10B981',
          fontSize: 38,
          fontWeight: 800,
          fontFamily: 'sans-serif',
        }}
      >
        K
      </div>
    ),
    { ...size }
  );
}
