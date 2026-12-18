/*
=================================================
AGENDA TELEFÔNICA
=================================================
*/

const URL_AGENDA_TELEFONICA =
    "https://ccb-parque-guarani.github.io/agenda/index.html";


/*
=================================================
PÁGINA
=================================================
*/

function agendaTelefonicaPage() {

    return `

        <div class="page">

            <!-- CABEÇALHO -->

            <div class="d-flex justify-content-between
                        align-items-center flex-wrap gap-3 mb-4">

                <div>

                    <h3 class="mb-1">

                        <i class="bi bi-telephone-fill me-2"></i>

                        Agenda Telefônica

                    </h3>

                    <p class="text-muted mb-0">

                        Consulta de contatos telefônicos

                    </p>

                </div>

            </div>


            <!-- AGENDA INCORPORADA -->

            <div class="card-custom p-2">

                <iframe

                    id="iframeAgendaTelefonica"

                    title="Agenda Telefônica"

                    src="${URL_AGENDA_TELEFONICA}"

                    style="
                        width: 100%;
                        height: 80vh;
                        min-height: 550px;
                        border: none;
                        border-radius: 8px;
                    ">

                </iframe>

            </div>

        </div>

    `;

}