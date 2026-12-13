import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { siguiente, type Auspiciante } from '../datos/auspiciantes';
import { colores, espacio, medida, radio, texto, toque } from '../tema';

const ROTAR_MS = 5000; // cada cuánto pasa solo al siguiente auspiciante

type Props = { auspiciantes: Auspiciante[]; alElegir: (id: string) => void };

// Banner del Inicio: un auspiciante a la vez, pasa solo y también se desliza con el dedo.
// No se mueve solo con un único auspiciante, mientras lo arrastras, con lector de pantalla ni con «reducir
// movimiento» del sistema (WCAG 2.2.2).
export function BannerAuspiciantes({ auspiciantes, alElegir }: Props) {
  const n = auspiciantes.length;
  const [ancho, setAncho] = useState(0);
  const [actual, setActual] = useState(0);
  const [arrastrando, setArrastrando] = useState(false);
  const [lector, setLector] = useState(false);
  const [quieto, setQuieto] = useState(false);
  const lista = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setLector);
    AccessibilityInfo.isReduceMotionEnabled().then(setQuieto);
    const subs = [
      AccessibilityInfo.addEventListener('screenReaderChanged', setLector),
      AccessibilityInfo.addEventListener('reduceMotionChanged', setQuieto),
    ];
    return () => subs.forEach((s) => s?.remove());
  }, []);

  // El admin puede borrar uno mientras el banner va por el último.
  useEffect(() => {
    if (actual >= n) setActual(0);
  }, [actual, n]);

  useEffect(() => {
    if (n < 2 || ancho === 0 || arrastrando || lector || quieto) return;
    const t = setInterval(() => setActual((i) => siguiente(i, n)), ROTAR_MS);
    return () => clearInterval(t);
  }, [n, ancho, arrastrando, lector, quieto]);

  useEffect(() => {
    if (ancho > 0) lista.current?.scrollTo({ x: actual * ancho, animated: true });
  }, [actual, ancho]);

  return (
    <View style={estilos.marco} onLayout={(e) => setAncho(e.nativeEvent.layout.width - 2 * medida.linea)}>
      <ScrollView
        ref={lista}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={() => setArrastrando(true)}
        onScrollEndDrag={() => setArrastrando(false)}
        onMomentumScrollEnd={(e) => {
          if (ancho > 0) setActual(Math.round(e.nativeEvent.contentOffset.x / ancho));
        }}
      >
        {ancho > 0 &&
          auspiciantes.map((a, i) => (
            <Pressable
              key={a.id}
              onPress={() => alElegir(a.id)}
              accessibilityRole="button"
              accessibilityLabel={[`Auspiciante ${i + 1} de ${n}: ${a.nombre}`, a.descripcion, 'Ver más'].filter(Boolean).join('. ')}
              style={({ pressed }) => [estilos.pagina, { width: ancho }, pressed && estilos.presionada]}
            >
              <View style={estilos.logo}>
                {a.logo ? (
                  <Image source={{ uri: a.logo }} style={estilos.imagenLogo} resizeMode="contain" accessible={false} />
                ) : (
                  <Text style={estilos.nombreLogo}>{a.nombre}</Text>
                )}
              </View>
              <View style={estilos.textos}>
                <Text style={estilos.rol}>Auspiciante</Text>
                <Text style={estilos.nombre}>{a.nombre}</Text>
                {a.descripcion ? (
                  <Text style={estilos.detalle} numberOfLines={2}>
                    {a.descripcion}
                  </Text>
                ) : null}
                <Text style={estilos.verMas}>Ver más ›</Text>
              </View>
            </Pressable>
          ))}
      </ScrollView>
      {n > 1 && (
        <Text style={estilos.puntos} accessible={false} importantForAccessibility="no">
          {auspiciantes.map((a, i) => (
            <Text key={a.id} style={i === actual ? estilos.puntoActual : undefined}>
              {i === actual ? '●' : '○'}
              {i < n - 1 ? ' ' : ''}
            </Text>
          ))}
        </Text>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  marco: {
    backgroundColor: colores.superficie,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    borderRadius: radio.ninguno,
    paddingBottom: espacio.s,
  },
  pagina: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.m,
    minHeight: toque.minimo,
    padding: espacio.l,
  },
  presionada: { backgroundColor: colores.primarioSuave },
  logo: {
    width: medida.logo,
    height: medida.avatar,
    backgroundColor: colores.fondo,
    borderWidth: medida.linea,
    borderColor: colores.borde,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagenLogo: { width: '100%', height: '100%' },
  nombreLogo: { ...texto.etiquetaCampo, color: colores.texto, textAlign: 'center' },
  textos: { flex: 1, gap: espacio.xs },
  rol: { ...texto.etiqueta, color: colores.primario },
  nombre: { ...texto.tarjeta, color: colores.texto },
  detalle: { ...texto.nota, color: colores.textoSuave },
  verMas: { ...texto.etiquetaCampo, color: colores.primario },
  puntos: { ...texto.nota, color: colores.textoSuave, textAlign: 'center' },
  puntoActual: { color: colores.primario },
});
