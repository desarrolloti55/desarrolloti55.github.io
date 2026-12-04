// El perfil se lee de la API de GitHub; si falla o se agota su límite (60 consultas por hora por visitante),
// se usa la copia local, que se edita a mano.
const URL_API_PERFIL = "https://api.github.com/users/desarrolloti55";
const URL_PERFIL_LOCAL = "assets/data/perfil.json";
const TAMANO_AVATAR = 256;
const TAMANO_ICONO = 64;
const SEPARADOR_BIO = "|";
const CLASE_VISIBLE = "presentacion--visible";

async function leerJson(url) {
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
        throw new Error(`No se pudo leer ${url}: ${respuesta.status}`);
    }
    return respuesta.json();
}

async function leerPerfil() {
    try {
        return await leerJson(URL_API_PERFIL);
    } catch (error) {
        console.warn("No se pudo leer el perfil de GitHub, se usa la copia local.", error);
        return leerJson(URL_PERFIL_LOCAL);
    }
}

// El HTML ya trae valores por defecto; si tampoco carga la copia local, la página sigue completa.
async function cargarPerfil() {
    const perfil = await leerPerfil();

    const elementoNombre = document.querySelector("[data-perfil='nombre']");
    const elementoAvatar = document.querySelector("[data-perfil='avatar']");
    const elementoResumen = document.querySelector("[data-perfil='resumen']");
    const elementoEnlace = document.querySelector("[data-perfil='enlace']");

    // name es opcional en GitHub, por eso se cae al login.
    const nombre = perfil.name || perfil.login;
    elementoNombre.textContent = nombre;
    elementoAvatar.src = `${perfil.avatar_url}&s=${TAMANO_AVATAR}`;
    elementoAvatar.alt = `Foto de perfil de ${nombre}`;
    document.querySelector("[data-perfil='icono']").href = `${perfil.avatar_url}&s=${TAMANO_ICONO}`;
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
        console.warn("No se pudo cargar el perfil, se muestran los datos por defecto.", error);
    })
    .finally(() => {
        document.querySelector(".presentacion").classList.add(CLASE_VISIBLE);
    });
