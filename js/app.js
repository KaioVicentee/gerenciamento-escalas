/*
=================================================
APP.JS
CONFIGURAÇÕES GLOBAIS
=================================================
*/

const App = {

    version: "1.0.0",

    nomeSistema: "Escala de Porteiros",

    apiUrl: "",

    debug: true

};

/*
=================================================
INICIALIZAÇÃO
=================================================
*/

document.addEventListener(
    "DOMContentLoaded",
    () => {

        inicializarTema();

        inicializarMenuMobile();

        inicializarEventos();

    }
);

/*
=================================================
TEMAS
=================================================
*/

function inicializarTema() {

    const temaSalvo =
        localStorage.getItem("theme");

    if (temaSalvo === "dark") {

        document.documentElement.setAttribute(
            "data-theme",
            "dark"
        );

    } else {

        document.documentElement.setAttribute(
            "data-theme",
            "light"
        );

    }

}

function toggleTheme() {

    const temaAtual =
        document.documentElement.getAttribute(
            "data-theme"
        );

    const novoTema =
        temaAtual === "dark"
            ? "light"
            : "dark";

    document.documentElement.setAttribute(
        "data-theme",
        novoTema
    );

    localStorage.setItem(
        "theme",
        novoTema
    );

    

}

/*
=================================================
MENU MOBILE
=================================================
*/

function inicializarMenuMobile() {

    const btn =
        document.getElementById(
            "mobile-menu-btn"
        );

    const sidebar =
        document.querySelector(
            ".sidebar"
        );

    const overlay =
        document.getElementById(
            "sidebar-overlay"
        );

    if (!btn || !sidebar || !overlay)
        return;

    btn.addEventListener(
        "click",
        () => {

            sidebar.classList.toggle(
                "show"
            );

            overlay.classList.toggle(
                "show"
            );

        }
    );

    overlay.addEventListener(
        "click",
        () => {

            fecharMenuMobile();

        }
    );

}

function fecharMenuMobile() {

    const sidebar =
        document.querySelector(
            ".sidebar"
        );

    const overlay =
        document.getElementById(
            "sidebar-overlay"
        );

    if (sidebar)
        sidebar.classList.remove(
            "show"
        );

    if (overlay)
        overlay.classList.remove(
            "show"
        );

}

/*
=================================================
EVENTOS GLOBAIS
=================================================
*/

function inicializarEventos() {

    const btnTema =
        document.getElementById(
            "theme-toggle"
        );

    if (btnTema) {

        btnTema.addEventListener(
            "click",
            toggleTheme
        );

    }

}

/*
=================================================
TOAST
=================================================
*/

function mostrarToast(
    mensagem,
    tipo = "success"
) {

    const containerId =
        "toast-container";

    let container =
        document.getElementById(
            containerId
        );

    if (!container) {

        container =
            document.createElement(
                "div"
            );

        container.id =
            containerId;

        container.className =
            "toast-container position-fixed top-0 end-0 p-3";

        document.body.appendChild(
            container
        );

    }

    const toastId =
        "toast-" + Date.now();

    const bgClass =
        tipo === "success"
            ? "text-bg-success"
            : tipo === "danger"
            ? "text-bg-danger"
            : tipo === "warning"
            ? "text-bg-warning"
            : "text-bg-primary";

    const html = `
        <div
            id="${toastId}"
            class="toast ${bgClass}"
            role="alert">

            <div class="d-flex">

                <div class="toast-body">

                    ${mensagem}

                </div>

                <button
                    type="button"
                    class="btn-close btn-close-white me-2 m-auto"
                    data-bs-dismiss="toast">
                </button>

            </div>

        </div>
    `;

    container.insertAdjacentHTML(
        "beforeend",
        html
    );

    const toastElement =
        document.getElementById(
            toastId
        );

    const toast =
        new bootstrap.Toast(
            toastElement,
            {
                delay: 3500
            }
        );

    toast.show();

    toastElement.addEventListener(
        "hidden.bs.toast",
        () => {

            toastElement.remove();

        }
    );

}

/*
=================================================
MODAL DE AVISOS
=================================================
*/

function mostrarAviso(
    mensagem
) {

    const container =
        document.getElementById(
            "alertaMensagem"
        );

    if (!container)
        return;

    container.innerHTML =
        mensagem;

    const modalElement =
        document.getElementById(
            "alertaModal"
        );

    const modal =
        new bootstrap.Modal(
            modalElement
        );

    modal.show();

}

/*
=================================================
UTILIDADES
=================================================
*/

function gerarId() {

    return Date.now();

}

function formatarData(
    data
) {

    return new Date(data)
        .toLocaleDateString(
            "pt-BR"
        );

}

function hoje() {

    return new Date()
        .toISOString()
        .split("T")[0];

}

/*
=================================================
VERIFICAÇÃO DE OBSERVAÇÃO
=================================================
*/

function possuiObservacao(
    porteiro
) {

    if (!porteiro)
        return false;

    return (
        porteiro.observacao &&
        porteiro.observacao.trim() !== ""
    );

}

/*
=================================================
LOG
=================================================
*/

function log(...dados) {

    if (!App.debug)
        return;

    console.log(
        "[PORTEIROS]",
        ...dados
    );

}

/*
=================================================
PDF
=================================================
*/

function gerarPdf() {

    mostrarToast(
        "Geração de PDF será implementada em breve.",
        "warning"
    );

}

/*
=================================================
GOOGLE SHEETS
=================================================
*/

async function conectarSheets() {

    log(
        "Integração Google Sheets ainda não configurada."
    );

}

/*
=================================================
LOADING
=================================================
*/

function mostrarLoading() {

    document.body.style.cursor =
        "wait";

}

function esconderLoading() {

    document.body.style.cursor =
        "default";

}



function abrirMenuMobile() {

    const sidebar = document.querySelector(".sidebar");

    if (!sidebar) return;

    sidebar.classList.add("show");

}