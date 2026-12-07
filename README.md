# HITO App

Sitio comercial de HITO App. Presenta la plataforma de taller, la app para ciclistas, los planes y el adicional HITO AI.

## Vista local

Serví el directorio por HTTP. La interfaz usa HTML, CSS y JavaScript sin dependencias de frontend ni paso de compilación. Las imágenes y el código del visor están en assets/.

## GitHub Pages

El sitio se publica desde la raíz de main en este repositorio. En Settings → Pages, elegí Deploy from a branch y seleccioná main y /(root). El archivo .nojekyll indica que el contenido se sirve tal como está. Las rutas de los recursos son relativas y funcionan en la URL de proyecto de GitHub Pages. La contratación por formulario requiere Cloudflare Workers.

Las capturas del sitio están preparadas para publicación. Usá únicamente capturas revisadas para difusión pública al reemplazarlas.

## Contratación en hito.tech

El formulario envía los datos al Worker de Cloudflare por `POST /api/contratacion`. El Worker envía un correo a `bicicleteriah@gmail.com` y, si Cloudflare acepta el envío, la página deriva al enlace de Mercado Pago. El correo identifica la opción elegida, el importe y el contacto. La derivación a Mercado Pago no confirma que se haya hecho el pago.

Antes de publicar, comprobar que el nombre del Worker en el panel sea `hito-sitio-comercial` y que su comando de despliegue lea `wrangler.jsonc` (por ejemplo, `npx wrangler deploy` sin un override de assets). Configurar Email Sending para `alta.hito.tech` en Cloudflare y verificar `bicicleteriah@gmail.com` como destinatario si el plan lo exige. El remitente configurado es `contrataciones@alta.hito.tech`. No se necesita guardar contraseñas de Gmail ni claves en el repositorio.

El catálogo en `assets/offers.mjs` define los enlaces y los importes. Para el anual se cobran 10 meses, excepto PRO con WhatsApp AI, que se calcula sobre 9 meses. Si se modifica un precio, actualizar también el importe inicial del HTML y el enlace correspondiente de Mercado Pago.

Para revisar la interfaz localmente, serví la carpeta por HTTP, por ejemplo con `python -m http.server 8000`. Para simular el Worker y el envío de correo, usá `npx wrangler dev`. Antes de habilitar producción, verificá una solicitud de prueba en la bandeja de entrada y comprobá la pantalla de Mercado Pago sin efectuar un pago.
