const API_URL =
    "https://script.google.com/macros/s/AKfycbz694EP17Crw2PbvDWKDfvZQK3YpJtJsWTnONRqo83qaMRqpESK64z3e24NeYsIMh4f/exec";

async function carregarModelos() {

    const resposta =
        await fetch(
            `${API_URL}?action=modelos`
        );

    const dados =
        await resposta.json();

    return dados;

}
async function salvarModeloSheets(
    nome
) {

    await fetch(
        API_URL,
        {
            method:"POST",

            body: JSON.stringify({

                action:
                "salvarModelo",

                nome

            })
        }
    );

}
async function atualizarModeloSheets(
    id,
    nome
) {

    await fetch(
        API_URL,
        {
            method: "POST",

            body: JSON.stringify({

                action:
                    "atualizarModelo",

                id,

                nome

            })
        }
    );

}
async function excluirModeloSheets(id) {

    const resposta = await fetch(API_URL, {
        method: "POST",
        redirect: "follow",
        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
            action: "excluirModelo",
            id
        })
    });

    if (!resposta.ok) {
        throw new Error("Erro na comunicação com o servidor.");
    }

    return await resposta.json();
}

/*
=================================================
GOOGLE SHEETS - PORTAS
=================================================
*/

async function carregarPortasSheets() {

    const resposta = await fetch(
        `${API_URL}?action=portas`
    );

    if (!resposta.ok) {
        throw new Error("Erro ao carregar portas.");
    }

    const dados = await resposta.json();

    if (!Array.isArray(dados)) {
        throw new Error(
            dados.message || "Resposta inválida."
        );
    }

    return dados;

}


async function requisicaoPortas(action, parametros = {}) {

    const resposta = await fetch(API_URL, {

        method: "POST",

        redirect: "follow",

        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },

        body: JSON.stringify({
            action,
            ...parametros
        })

    });

    if (!resposta.ok) {
        throw new Error("Erro de comunicação.");
    }

    const resultado = await resposta.json();

    if (resultado.success !== true) {
        throw new Error(
            resultado.message || "Operação não realizada."
        );
    }

    return resultado;

}


async function salvarPortaSheets(dados) {

    return requisicaoPortas(
        "salvarPorta",
        { dados }
    );

}

async function atualizarPortaSheets(dados) {

    return requisicaoPortas(
        "atualizarPorta",
        { dados }
    );

}


async function desativarPortaSheets(id) {

    return requisicaoPortas(
        "desativarPorta",
        { id }
    );

}


async function reativarPortaSheets(id) {

    return requisicaoPortas(
        "reativarPorta",
        { id }
    );

}
/*
=================================================
API AGENDA MENSAL
=================================================
*/

async function requisicaoAgenda(action, parametros = {}) {

    const resposta = await fetch(API_URL, {

        method: "POST",

        redirect: "follow",

        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },

        body: JSON.stringify({
            action,
            ...parametros
        })

    });

    if (!resposta.ok) {
        throw new Error("Erro de comunicação.");
    }

    const resultado = await resposta.json();

    if (resultado.success !== true) {
        throw new Error(
            resultado.message || "Operação não realizada."
        );
    }

    return resultado.resultado ?? resultado;
}


/*
=================================================
CARREGAR MÊS
=================================================
*/

async function carregarAgendaSheets(mes) {

    const resposta = await fetch(
        `${API_URL}?action=agendaMes&mes=${encodeURIComponent(mes)}`
    );

    if (!resposta.ok) {
        throw new Error("Erro ao carregar agenda.");
    }

    const dados = await resposta.json();

    if (dados.success !== true) {
        throw new Error(
            dados.message || "Erro ao consultar agenda."
        );
    }

    return dados;
}


/*
=================================================
GERAR MÊS
=================================================
*/

async function gerarAgendaSheetsAPI(mes) {

    return requisicaoAgenda(
        "gerarAgendaMes",
        { mes }
    );

}


/*
=================================================
ADICIONAR EVENTO EXTRA
=================================================
*/

async function adicionarEventoSheets(dados) {

    return requisicaoAgenda(
        "adicionarEventoAgenda",
        { dados }
    );

}


/*
=================================================
EDITAR OCORRÊNCIA
=================================================
*/

async function atualizarEventoSheets(dados) {

    return requisicaoAgenda(
        "atualizarEventoAgenda",
        { dados }
    );

}


/*
=================================================
REMOVER OCORRÊNCIA
=================================================
*/

async function removerEventoSheets(id) {

    return requisicaoAgenda(
        "removerEventoAgenda",
        { id }
    );

}

async function carregarEscalaSheets(eventoId) {

    const resposta = await fetch(
        `${API_URL}?action=escalaEvento&eventoId=${encodeURIComponent(eventoId)}`
    );

    if (!resposta.ok) {
        throw new Error("Erro ao consultar escala.");
    }

    const dados = await resposta.json();

    if (dados.success !== true) {
        throw new Error(
            dados.message || "Erro ao carregar escala."
        );
    }

    return dados.resultado ?? dados;
}



async function salvarEscalaSheetsAPI(dados) {

    const resposta = await fetch(API_URL, {

        method: "POST",

        redirect: "follow",

        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },

        body: JSON.stringify({
            action: "salvarEscala",
            dados
        })

    });

    if (!resposta.ok) {
        throw new Error("Erro de comunicação.");
    }

    const resultado = await resposta.json();

    if (resultado.success !== true) {
        throw new Error(
            resultado.message || "Erro ao salvar escala."
        );
    }

    const confirmado = resultado.resultado ?? resultado;

    if (confirmado.success !== true) {
        throw new Error(
            confirmado.message || "Gravação não confirmada."
        );
    }

    return confirmado;
}

async function carregarChecklistSheets(eventoId) {

    const url =
        `${API_URL}?action=checklistEvento&eventoId=${encodeURIComponent(eventoId)}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Erro ao consultar checklist.");
    }

    const dados = await response.json();

    if (dados.success === false) {
        throw new Error(
            dados.message || "Erro ao carregar checklist."
        );
    }

    return dados;
}



async function salvarChecklistSheets(dados) {

    const response = await fetch(API_URL, {

        method: "POST",

        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },

        body: JSON.stringify({

            action: "salvarChecklistEvento",

            dados: dados

        })

    });

    if (!response.ok) {
        throw new Error("Erro ao salvar checklist.");
    }

    const resultado = await response.json();

    if (resultado.success === false) {
        throw new Error(
            resultado.message || "Erro ao salvar checklist."
        );
    }

    return resultado;
}

/*
==========================================
CARREGAR PORTEIROS DO GOOGLE SHEETS
==========================================
*/

async function carregarPorteirosSheets() {

    const resposta = await fetch(
        `${API_URL}?action=porteiros`
    );

    if (!resposta.ok) {
        throw new Error("Erro ao carregar porteiros.");
    }

    const dados = await resposta.json();

    if (!Array.isArray(dados)) {
        throw new Error(
            dados.message || "Resposta inválida ao carregar porteiros."
        );
    }

    return dados;
}