/*
==========================================
ROUTER DA APLICAÇÃO
==========================================
*/

const routes = {

    dashboard: {
        title: "Dashboard",
        render: dashboardPage
    },

    porteiros: {
        title: "Porteiros",
        render: porteirosPage
    },

    portas: {
        title: "Portas",
        render: portasPage
    },

    eventos: {
        title: "Eventos",
        render: eventosPage
    },

    escalas: {
        title: "Escalas",
        render: escalasPage
    },

    agendaTelefonica: {
    title: "Agenda Telefônica",
    render: agendaTelefonicaPage
},
exportarPdf: {
    title: "Exportar PDF",
    render: exportarPdfPage
}

};

/*
==========================================
NAVEGAÇÃO
==========================================
*/

function navigate(page) {

    const route = routes[page];

    if (!route) return;

    document.getElementById("app")
        .innerHTML = route.render();

    atualizarTitulo(route.title);

    atualizarMenuAtivo(page);

    fecharMenuMobile();

    switch(page){

    case "dashboard":
        initDashboard();
        break;

    case "porteiros":
        initPorteiros();
        break;

    case "portas":
    initPortas();
    break;

    case "eventos":
    initEventos();
    break;

    case "escalas":
    initEscalas();
    break;
        
    case "agendaTelefonica":
    break;

    case "exportarPdf":
    initExportarPdf();
    break;

}

}

/*
==========================================
MENU ATIVO
==========================================
*/

function atualizarMenuAtivo(page) {

    document
        .querySelectorAll(
            ".menu-item[data-page]"
        )
        .forEach(item => {

            item.classList.remove(
                "active"
            );

        });

    const activeButton =
        document.querySelector(
            `[data-page="${page}"]`
        );

    if(activeButton){

        activeButton.classList.add(
            "active"
        );

    }

}

/*
==========================================
MENU MOBILE
==========================================
*/

function fecharMenuMobile() {

    const sidebar =
        document.querySelector(
            ".sidebar"
        );

    const overlay =
        document.getElementById(
            "sidebar-overlay"
        );

    if(sidebar){

        sidebar.classList.remove(
            "show"
        );

    }

    if(overlay){

        overlay.classList.remove(
            "show"
        );

    }

}

/*
==========================================
ROTA INICIAL
==========================================
*/

document.addEventListener(
    "DOMContentLoaded",
    () => {

        navigate(
            "dashboard"
        );

    }
);
function atualizarTitulo(title) {

    const pageTitle =
        document.getElementById(
            "page-title"
        );

    if (pageTitle) {

        pageTitle.textContent =
            title;

    }

}
