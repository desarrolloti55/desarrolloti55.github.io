// El usuario sale del dominio de GitHub Pages (<usuario>.github.io), así el sitio funciona en cualquier cuenta sin
// cambiar el código. En local no hay dominio: se pasa con ?usuario=<usuario>.
const SUFIJO_PAGES = ".github.io";
const PARAMETRO_USUARIO = "usuario";
const TAMANO_AVATAR = 256;
const TAMANO_ICONO = 64;
const SEPARADOR_BIO = "|";
const CLASE_VISIBLE = "presentacion--visible";

function obtenerUsuario() {
    const host = window.location.hostname.toLowerCase();
    if (host.endsWith(SUFIJO_PAGES)) {
        return host.slice(0, -SUFIJO_PAGES.length);
    }
    return new URLSearchParams(window.location.search).get(PARAMETRO_USUARIO);
}

async function leerJson(url) {
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
        throw new Error(`No se pudo leer ${url}: ${respuesta.status}`);
    }
    return respuesta.json();
}

// Si la API falla o se agota su límite (60 consultas por hora por visitante), se arma lo que no la necesita:
// la foto y el enlace salen de github.com/<usuario>.
async function leerPerfil(usuario) {
    try {
        return await leerJson(`https://api.github.com/users/${encodeURIComponent(usuario)}`);
    } catch (error) {
        console.warn("No se pudo leer el perfil de GitHub, se muestran los datos básicos.", error);
        return {
            login: usuario,
            name: null,
            bio: null,
            avatar_url: `https://github.com/${encodeURIComponent(usuario)}.png`,
            html_url: `https://github.com/${encodeURIComponent(usuario)}`,
        };
    }
}

// avatars.githubusercontent.com usa "s" para el tamaño y github.com/<usuario>.png usa "size".
function urlAvatar(avatarUrl, tamano) {
    const url = new URL(avatarUrl);
    url.searchParams.set(url.hostname === "github.com" ? "size" : "s", tamano);
    return url.toString();
}

// El HTML trae valores genéricos; sin usuario (por ejemplo, en local sin ?usuario=) la página se queda con ellos.
async function cargarPerfil() {
    const usuario = obtenerUsuario();
    if (!usuario) {
        throw new Error(`No hay usuario: el sitio no está en ${SUFIJO_PAGES} ni trae ?${PARAMETRO_USUARIO}=`);
    }
    const perfil = await leerPerfil(usuario);

    const elementoNombre = document.querySelector("[data-perfil='nombre']");
    const elementoAvatar = document.querySelector("[data-perfil='avatar']");
    const elementoResumen = document.querySelector("[data-perfil='resumen']");
    const elementoEnlace = document.querySelector("[data-perfil='enlace']");

    // name es opcional en GitHub, por eso se cae al login.
    const nombre = perfil.name || perfil.login;
    elementoNombre.textContent = nombre;
    elementoAvatar.src = urlAvatar(perfil.avatar_url, TAMANO_AVATAR);
    elementoAvatar.alt = `Foto de perfil de ${nombre}`;
    document.querySelector("[data-perfil='icono']").href = urlAvatar(perfil.avatar_url, TAMANO_ICONO);
    elementoEnlace.href = perfil.html_url;
    document.title = nombre;

    // bio puede ser null; en ese caso se conserva el resumen del HTML.
    if (perfil.bio) {
        mostrarBio(elementoResumen, perfil.bio);
    }
}

// GitHub solo permite texto plano en una línea, así que el separador "|" se convierte aquí en
// salto de línea y negrita. Se arman nodos en lugar de usar innerHTML porque la bio es texto externo.
function mostrarBio(elementoResumen, bio) {
    const [titular, ...lstRestoBio] = bio.split(SEPARADOR_BIO).map((parte) => parte.trim());
    elementoResumen.replaceChildren();

    if (lstRestoBio.length === 0) {
        elementoResumen.textContent = titular;
        return;
    }

    const elementoTitular = document.createElement("strong");
    elementoTitular.className = "presentacion__titular";
    elementoTitular.textContent = titular;
    elementoResumen.append(elementoTitular, lstRestoBio.join(` ${SEPARADOR_BIO} `));
}

// La página permanece oculta hasta tener los datos reales para no mostrar el nombre base un instante.
// Si no hay datos se muestra igual con los valores por defecto del HTML.
cargarPerfil()
    .catch((error) => {
        console.warn("No se pudo cargar el perfil, se muestran los valores por defecto.", error);
    })
    .finally(() => {
        document.querySelector(".presentacion").classList.add(CLASE_VISIBLE);
    });
