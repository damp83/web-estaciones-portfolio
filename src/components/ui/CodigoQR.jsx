import React, { useMemo } from 'react';
import qrcode from 'qrcode-generator';

// Código QR dibujado en la propia página: el enlace no se envía a ningún servicio
export default function CodigoQR({ url, className }) {
  const { lado, trazo } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x + 2} ${y + 2}h1v1h-1z`;
    return { lado: n + 4, trazo: d };
  }, [url]);
  return <svg viewBox={`0 0 ${lado} ${lado}`} shapeRendering="crispEdges" aria-hidden="true" className={className}><path fill="#fff" d={`M0 0h${lado}v${lado}H0z`} /><path fill="#000" d={trazo} /></svg>;
}
