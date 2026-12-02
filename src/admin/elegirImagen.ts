// Abre el selector de archivos del navegador y devuelve la imagen reducida como data URI, o null si se cancela.
// El panel solo corre en la web, así que se usan <input type="file"> y <canvas> sin dependencias.
// ponytail: la imagen se guarda dentro del documento de Firestore (límite 1 MB por documento) porque
// Firebase Storage pide el plan Blaze en proyectos nuevos. Si activan Blaze, conviene pasarla a Storage.

export const LADO_MAXIMO = 256; // px: las fotos se ven a 56–64 en la app y los logos a 96 × 56

export function elegirImagen(formato: 'foto' | 'logo'): Promise<string | null> {
  return new Promise((resolver, rechazar) => {
    const entrada = document.createElement('input');
    entrada.type = 'file';
    entrada.accept = 'image/png,image/jpeg,image/webp';
    entrada.onchange = () => {
      const archivo = entrada.files?.[0];
      if (!archivo) return resolver(null);
      const url = URL.createObjectURL(archivo);
      const imagen = new window.Image();
      imagen.onload = () => {
        const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
        const lienzo = document.createElement('canvas');
        lienzo.width = Math.round(imagen.width * escala);
        lienzo.height = Math.round(imagen.height * escala);
        lienzo.getContext('2d')!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
        URL.revokeObjectURL(url);
        // Logo en PNG para conservar la transparencia; foto en JPEG, que pesa menos.
        resolver(formato === 'logo' ? lienzo.toDataURL('image/png') : lienzo.toDataURL('image/jpeg', 0.85));
      };
      imagen.onerror = () => {
        URL.revokeObjectURL(url);
        rechazar(new Error('No se pudo leer la imagen'));
      };
      imagen.src = url;
    };
    entrada.click();
  });
}
