import { ImageResponse } from 'next/og';

export const alt = 'OpsDesk — SOP-Grounded Triage & Escalation Agent';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          backgroundColor: '#0f172a',
          color: '#ffffff',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '12px',
              background: '#1e293b',
              border: '2px solid rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '26px',
              fontWeight: 700,
            }}
          >
            OD
          </div>
          <span style={{ fontSize: '28px', fontWeight: 600, color: '#cbd5e1' }}>
            OpsDesk
          </span>
        </div>

        <h1
          style={{
            fontSize: '60px',
            fontWeight: 800,
            lineHeight: 1.1,
            margin: 0,
            maxWidth: '900px',
          }}
        >
          SOP-Grounded Triage &amp; Escalation Agent
        </h1>

        <p
          style={{
            fontSize: '26px',
            color: '#cbd5e1',
            margin: 0,
            maxWidth: '820px',
          }}
        >
          Consistent policy answers and audited escalations for founders and ops teams.
        </p>
      </div>
    ),
    { ...size }
  );
}