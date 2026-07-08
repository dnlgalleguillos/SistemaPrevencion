const ESTADO_BADGE = {
  activo:      { bg: '#dcfce7', color: '#166534', label: 'Activo' },
  pendiente:   { bg: '#ffedd5', color: '#9a3412', label: 'Pendiente' },
  condicional: { bg: '#f1f5f9', color: '#475569', label: 'Condicional' },
};

export default function CardProtocolo({ protocolo, iconoEmoji, iconoBg, bordeColor, bannerExtra, onVerEvaluaciones }) {
  const badge = ESTADO_BADGE[protocolo.estado] || ESTADO_BADGE.activo;

  return (
    <div style={{
      backgroundColor: '#fff', borderRadius: 12,
      boxShadow: '0 1px 6px rgba(0,0,0,0.08)',
      borderTop: `3px solid ${bordeColor}`,
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
    }}>
      <div style={{ padding: '20px 22px', flex: 1 }}>
        {/* Cabecera */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 44, height: 44, borderRadius: '50%',
              backgroundColor: iconoBg, display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontSize: 22,
            }}>
              {iconoEmoji}
            </div>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1e3a8a', margin: 0 }}>
                {protocolo.codigo}
              </h3>
              <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>
                {protocolo.nombre}
              </p>
            </div>
          </div>
          <span style={{
            backgroundColor: badge.bg, color: badge.color,
            fontSize: 11, fontWeight: 700, padding: '3px 10px',
            borderRadius: 20, whiteSpace: 'nowrap',
          }}>
            {badge.label}
          </span>
        </div>

        {/* Descripción */}
        <p style={{ fontSize: 13, color: '#4b5563', lineHeight: 1.6, marginBottom: 12 }}>
          {protocolo.observaciones}
        </p>

        {/* Trabajadores */}
        {protocolo.trabajadores_expuestos && (
          <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 12 }}>
            <strong>Expuestos:</strong> {protocolo.trabajadores_expuestos}
          </p>
        )}

        {/* Banner extra (Calama, MMC, etc.) */}
        {bannerExtra}

        {/* Próxima aplicación */}
        {protocolo.proxima_aplicacion && (
          <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 0 }}>
            <strong>Próxima aplicación:</strong> {protocolo.proxima_aplicacion}
          </p>
        )}
      </div>

      <div style={{ borderTop: '1px solid #f1f5f9', padding: '12px 22px' }}>
        <button
          onClick={onVerEvaluaciones}
          style={{
            background: 'none', border: `1px solid ${bordeColor}`, color: bordeColor,
            borderRadius: 8, padding: '7px 16px', fontSize: 13, fontWeight: 600,
            cursor: 'pointer', width: '100%', transition: 'background 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = bordeColor; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = bordeColor; }}
        >
          Ver evaluaciones →
        </button>
      </div>
    </div>
  );
}
