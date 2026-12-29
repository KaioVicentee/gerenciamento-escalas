/*
=================================================
PÁGINA EXPORTAR PDF
=================================================
*/

function exportarPdfPage() {

    const hoje = new Date();

    const mesAtual = [
        hoje.getFullYear(),
        String(hoje.getMonth() + 1).padStart(2, "0")
    ].join("-");

    return `

        <div class="page">

            <div class="mb-4">

                <h3 class="mb-1">
                    <i class="bi bi-file-earmark-pdf me-2"></i>
                    Exportar Escala em PDF
                </h3>

                <p class="text-muted mb-0">
                    Configure os filtros para gerar sua escala.
                </p>

            </div>

            <div class="card-custom">

                <div class="row g-3">

                    <!-- MÊS -->
                    <div class="col-md-6">

                        <label class="form-label">
                            Mês da Escala
                        </label>

                        <input
                            type="month"
                            id="mesExportarPdf"
                            class="form-control"
                            value="${mesAtual}">
                    </div>


                    <!-- GRUPO -->
                    <div class="col-md-6">

                        <label class="form-label">
                            Grupo
                        </label>

                        <select
                            id="grupoExportarPdf"
                            class="form-select">

                            <option value="ambos">
                                Ambos
                            </option>

                            <option value="irmao">
                                Irmãos
                            </option>

                            <option value="irma">
                                Irmãs
                            </option>

                        </select>
                    </div>


                    <!-- PORTAS -->
                    <div class="col-md-6">

                        <label class="form-label">
                            Portas
                        </label>

                        <select
                            id="portaExportarPdf"
                            class="form-select">

                            <option value="todas">
                                Todas as Portas
                            </option>

                        </select>
                    </div>


                    <!-- EVENTOS -->
                    <div class="col-md-6">

                        <label class="form-label">
                            Eventos
                        </label>

                        <select
                            id="tipoEventoExportarPdf"
                            class="form-select">

                            <option value="todos">
                                Todos os Eventos
                            </option>

                            <option value="fixos">
                                Eventos Fixos
                            </option>

                            <option value="extras">
                                Eventos Extras
                            </option>

                        </select>
                    </div>

                </div>


                <div class="mt-4">

                    <button
                        type="button"
                        class="btn btn-danger"
                        onclick="gerarPdfSelecionado()">

                        <i class="bi bi-file-earmark-arrow-down me-2"></i>
                        Gerar PDF

                    </button>

                </div>

            </div>

        </div>

    `;
}


/*
=================================================
CARREGAR PORTAS
=================================================
*/

async function initExportarPdf() {

    const select = document.getElementById(
        "portaExportarPdf"
    );

    if (!select) return;

    try {

        const portas = await carregarPortasSheets();

        portas.forEach(porta => {

            if (
                porta.ativo === false ||
                String(porta.ativo).toLowerCase() === "false"
            ) {
                return;
            }

            const option = document.createElement("option");

            option.value = porta.id;
            option.textContent = porta.nome;

            select.appendChild(option);

        });

    } catch (erro) {

        console.error(
            "Erro ao carregar portas:",
            erro
        );

        alert("Não foi possível carregar as portas.");

    }

}


/*
=================================================
GERAR PDF COM FILTROS
=================================================
*/

async function gerarPdfSelecionado() {

    const mes = document.getElementById(
        "mesExportarPdf"
    ).value;

    const grupo = document.getElementById(
        "grupoExportarPdf"
    ).value;

    const porta = document.getElementById(
        "portaExportarPdf"
    ).value;

    const tipoEvento = document.getElementById(
        "tipoEventoExportarPdf"
    ).value;

    if (!mes) {
        alert("Selecione o mês da escala.");
        return;
    }

    await gerarPdf(
        mes,
        grupo,
        porta,
        tipoEvento
    );

}