# Carta de presentación

Sitio estático (HTML, CSS y JavaScript sin dependencias) publicado con GitHub Pages en `https://<usuario>.github.io`,
con los datos del perfil de GitHub de ese usuario.

## Estructura

```text
index.html                      Contenido de la página
assets/
  css/styles.css                Estilos, tema claro y oscuro automático
  images/greca-oro.svg          Máscara de la fila dorada de la greca de fondo
  images/greca-cian.svg         Máscara de la fila cian de la greca de fondo
  js/perfil.js                  Carga en la tarjeta el perfil de GitHub del usuario del dominio
  js/efectos.js                 Foco de luz que sigue al cursor
```

## De dónde salen los datos

El usuario sale del dominio: en `<usuario>.github.io` la tarjeta lee `api.github.com/users/<usuario>`. El
nombre, la bio y la foto se cambian en el perfil de GitHub; en la bio, un `|` separa el titular de la segunda
línea. Si el repositorio pasa a otra cuenta como `<otro>.github.io`, no hay que cambiar nada.

Si la API falla o se agota su límite (60 consultas por hora por visitante), la tarjeta muestra el login, la foto
de `github.com/<usuario>.png` y el enlace al perfil. Sin usuario se quedan los valores genéricos de `index.html`.

## Uso local

El navegador bloquea las máscaras de la greca al abrir el HTML directamente desde el disco (`file://`), y en
local no hay dominio del que sacar el usuario. Hay que servir la carpeta y pasar el usuario en la URL:

```powershell
npx serve .
```

y abrir `http://localhost:3000/?usuario=<usuario>`. También sirve la extensión Live Server de VS Code o Kiro.

## Diseño

- Los colores están en variables CSS al inicio de `styles.css`; el tema se
  elige según la preferencia del sistema.
- La opacidad de la greca se ajusta con `--opacidad-patron`.
- Las filas de la greca se pintan con el color del tema usando los SVG como
  máscara, por eso mantienen contraste en ambos temas.
- Con "reducir movimiento" activado en el sistema se desactivan las
  animaciones.
