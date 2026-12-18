/*
=================================================
PDF
=================================================
*/

async function gerarPdf() {

    try {

        const { jsPDF } =
            window.jspdf;

        const pdf =
            new jsPDF(
                "p",
                "mm",
                "a4"
            );

        let y = 20;

        /*
        =========================================
        CABEÇALHO
        =========================================
        */

        pdf.setFontSize(18);

        pdf.text(
            "ESCALA DE PORTEIROS",
            105,
            y,
            {
                align: "center"
            }
        );

        y += 10;

        pdf.setFontSize(10);

        pdf.text(
            `Gerado em: ${new Date().toLocaleDateString("pt-BR")}`,
            105,
            y,
            {
                align: "center"
            }
        );

        y += 15;

        /*
        =========================================
        VERIFICA SE EXISTEM ESCALAS
        =========================================
        */

        if (
            !escalasMock ||
            escalasMock.length === 0
        ) {

            pdf.setFontSize(12);

            pdf.text(
                "Nenhuma escala cadastrada.",
                20,
                y
            );

            pdf.save(
                "escala-porteiros.pdf"
            );

            return;
        }

        /*
        =========================================
        ESCALAS
        =========================================
        */

        escalasMock.forEach(
            escala => {

                const evento =
                    eventosMock.find(
                        e =>
                        e.id ===
                        escala.eventoId
                    );

                if (!evento)
                    return;

                if (y > 250) {

                    pdf.addPage();

                    y = 20;

                }

                pdf.setFontSize(14);

                pdf.text(
                    evento.nome,
                    15,
                    y
                );

                y += 6;

                pdf.setFontSize(10);

                pdf.text(
                    `Data: ${formatarData(evento.data)}`,
                    15,
                    y
                );

                y += 5;

                pdf.text(
                    `Tipo: ${evento.tipo}`,
                    15,
                    y
                );

                y += 8;

                escala.portas.forEach(
                    escalaPorta => {

                        const porta =
                            portasMock.find(
                                p =>
                                p.id ===
                                escalaPorta.portaId
                            );

                        if (!porta)
                            return;

                        if (y > 260) {

                            pdf.addPage();

                            y = 20;

                        }

                        pdf.setFontSize(12);

                        pdf.text(
                            porta.nome,
                            20,
                            y
                        );

                        y += 6;

                        escalaPorta.porteiros.forEach(
                            porteiroId => {

                                const porteiro =
                                    porteirosMock.find(
                                        p =>
                                        p.id ===
                                        porteiroId
                                    );

                                if (!porteiro)
                                    return;

                                pdf.setFontSize(10);

                                pdf.text(
                                    `• ${porteiro.nome}`,
                                    25,
                                    y
                                );

                                y += 5;

                            }
                        );

                        y += 3;

                    }
                );

                y += 10;

            }
        );

        /*
        =========================================
        OBSERVAÇÕES
        =========================================
        */

        const porteirosComObservacao =
            porteirosMock.filter(
                p =>
                p.observacao &&
                p.observacao.trim()
            );

        if (
            porteirosComObservacao.length
        ) {

            if (y > 220) {

                pdf.addPage();

                y = 20;

            }

            pdf.setFontSize(14);

            pdf.text(
                "OBSERVAÇÕES",
                15,
                y
            );

            y += 10;

            porteirosComObservacao.forEach(
                porteiro => {

                    if (y > 260) {

                        pdf.addPage();

                        y = 20;

                    }

                    pdf.setFontSize(11);

                    pdf.text(
                        porteiro.nome,
                        20,
                        y
                    );

                    y += 5;

                    const linhas =
                        pdf.splitTextToSize(
                            porteiro.observacao,
                            150
                        );

                    pdf.setFontSize(10);

                    pdf.text(
                        linhas,
                        25,
                        y
                    );

                    y +=
                        linhas.length * 5 +
                        5;

                }
            );

        }

        /*
        =========================================
        RODAPÉ
        =========================================
        */

        const paginas =
            pdf.getNumberOfPages();

        for (
            let i = 1;
            i <= paginas;
            i++
        ) {

            pdf.setPage(i);

            pdf.setFontSize(8);

            pdf.text(
                `Página ${i} de ${paginas}`,
                190,
                290,
                {
                    align: "right"
                }
            );

        }

        /*
        =========================================
        SALVAR
        =========================================
        */

        const dataAtual =
            new Date()
                .toLocaleDateString(
                    "pt-BR"
                )
                .replaceAll(
                    "/",
                    "-"
                );

        pdf.save(
            `escala-porteiros-${dataAtual}.pdf`
        );

        mostrarToast(
            "PDF gerado com sucesso."
        );

    } catch (erro) {

        console.error(
            erro
        );

        mostrarToast(
            "Erro ao gerar PDF.",
            "danger"
        );

    }

}