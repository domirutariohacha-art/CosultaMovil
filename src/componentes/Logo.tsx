type Variante = 'color' | 'blanco';

// Cubo isométrico del manual: superior naranja, izquierda azul, derecha azul profundo.
export function Cubo({ variante = 'color', alto = 40 }: { variante?: Variante; alto?: number }) {
  const blanco = variante === 'blanco';
  return (
    <svg width={alto * 0.866} height={alto} viewBox="0 0 259.8 300" aria-hidden="true">
      {blanco ? (
        <>
          <polygon fill="#FFFFFF" opacity="1" points="0,75 129.9,0 259.8,75 129.9,150" />
          <polygon fill="#FFFFFF" opacity="0.8" points="0,75 129.9,150 129.9,300 0,225" />
          <polygon fill="#FFFFFF" opacity="0.6" points="129.9,150 259.8,75 259.8,225 129.9,300" />
        </>
      ) : (
        <>
          <polygon fill="#F28C1B" points="0,75 129.9,0 259.8,75 129.9,150" />
          <polygon fill="#005198" points="0,75 129.9,150 129.9,300 0,225" />
          <polygon fill="#003A73" points="129.9,150 259.8,75 259.8,225 129.9,300" />
        </>
      )}
    </svg>
  );
}

// Imagotipo horizontal: cubo a la izquierda, nombre en Poppins Bold con dos tonos.
export function Logo({ variante = 'color', alto = 40 }: { variante?: Variante; alto?: number }) {
  const blanco = variante === 'blanco';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: alto * 0.2 }} aria-label="CosultaMovil">
      <Cubo variante={variante} alto={alto} />
      <span
        style={{
          font: `700 ${alto * 0.54}px/1 'Poppins', system-ui, sans-serif`,
          letterSpacing: '-0.02em',
          color: blanco ? '#FFFFFF' : '#005198',
        }}
      >
        Cosulta
        <span style={{ color: blanco ? '#FFFFFF' : '#F28C1B' }}>Movil</span>
      </span>
    </div>
  );
}
