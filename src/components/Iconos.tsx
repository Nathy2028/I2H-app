import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { medida } from '../tema';

// Íconos de línea del brand board (viewBox 24, trazo 2,4).
export type NombreIcono = 'inicio' | 'agenda' | 'retos' | 'mapa' | 'nooby' | 'volver';

export function Icono({ nombre, color }: { nombre: NombreIcono; color: string }) {
  const trazo = { stroke: color, strokeWidth: medida.lineaIcono, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <Svg width={medida.icono} height={medida.icono} viewBox="0 0 24 24" accessible={false}>
      {nombre === 'inicio' && <Path {...trazo} d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />}
      {nombre === 'agenda' && (
        <>
          <Rect {...trazo} x={3} y={5} width={18} height={16} />
          <Path {...trazo} d="M3 10h18M8 3v4M16 3v4" />
        </>
      )}
      {nombre === 'retos' && <Path {...trazo} d="M5 21V4h11l-2 4 2 4H5" />}
      {nombre === 'mapa' && (
        <>
          <Path {...trazo} d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z" />
          <Circle {...trazo} cx={12} cy={9} r={2.5} />
        </>
      )}
      {nombre === 'nooby' && <Path {...trazo} d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />}
      {nombre === 'volver' && <Path {...trazo} d="M15 5l-7 7 7 7" />}
    </Svg>
  );
}
