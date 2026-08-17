/* =========================================================
   TITA PETCARE — SCRIPT PRINCIPAL
========================================================= */

document.addEventListener("DOMContentLoaded", () => {


    /* =====================================================
       MENU MOBILE
    ===================================================== */

    const menuButton = document.getElementById("menuButton");
    const nav = document.querySelector(".nav");

    if (menuButton && nav) {

        menuButton.addEventListener("click", () => {

            nav.classList.toggle("nav-open");

            menuButton.classList.toggle("menu-open");

        });


        // Fecha o menu quando clicamos num link

        const navLinks = nav.querySelectorAll("a");

        navLinks.forEach(link => {

            link.addEventListener("click", () => {

                nav.classList.remove("nav-open");

                menuButton.classList.remove("menu-open");

            });

        });

    }


    /* =====================================================
       FORMULÁRIO DE MARCAÇÕES
    ===================================================== */

    const bookingForm =
        document.getElementById("bookingForm");


    if (bookingForm) {

        bookingForm.addEventListener(
            "submit",
            async (event) => {

                event.preventDefault();


                /* =============================================
                   BOTÃO
                ============================================= */

                const submitButton =
                    bookingForm.querySelector(
                        ".form-submit"
                    );


                if (!submitButton) {
                    return;
                }


                const originalButtonText =
                    submitButton.textContent;


                /* =============================================
                   EVITAR DUPLO ENVIO
                ============================================= */

                if (submitButton.disabled) {
                    return;
                }


                submitButton.disabled = true;

                submitButton.textContent =
                    "A enviar pedido...";


                /* =============================================
                   RECOLHER DADOS DO FORMULÁRIO
                ============================================= */

                const formData =
                    new FormData(bookingForm);


                const nome =
                    formData.get("nome")?.trim();


                const telefone =
                    formData.get("telefone")?.trim();


                const email =
                    formData.get("email")?.trim();


                const animalNome =
                    formData
                        .get("animal_nome")
                        ?.trim();


                const animalTipo =
                    formData.get("animal_tipo");


                const quantidade =
                    formData.get("quantidade");


                const idade =
                    formData
                        .get("idade")
                        ?.trim();


                const servico =
                    formData.get("servico");


                const dataInicio =
                    formData.get("data_inicio");


                const dataFim =
                    formData.get("data_fim");


                const mensagem =
                    formData
                        .get("mensagem")
                        ?.trim();


                /* =============================================
                   VALIDAR CAMPOS PRINCIPAIS
                ============================================= */

                if (
                    !nome ||
                    !telefone ||
                    !email ||
                    !animalNome ||
                    !animalTipo ||
                    !quantidade ||
                    !servico ||
                    !dataInicio ||
                    !dataFim
                ) {

                    showBookingMessage(
                        "Por favor, preencha todos os campos obrigatórios.",
                        "error"
                    );


                    resetSubmitButton(
                        submitButton,
                        originalButtonText
                    );


                    return;
                }


                /* =============================================
                   VALIDAR DATAS
                ============================================= */

                const inicio =
                    new Date(dataInicio);


                const fim =
                    new Date(dataFim);


                if (fim < inicio) {

                    showBookingMessage(
                        "A data de fim não pode ser anterior à data de início.",
                        "error"
                    );


                    resetSubmitButton(
                        submitButton,
                        originalButtonText
                    );


                    return;
                }


                /* =============================================
                   VERIFICAR SUPABASE
                ============================================= */

                if (
                    typeof supabaseClient ===
                    "undefined"
                ) {

                    showBookingMessage(
                        "Não foi possível ligar ao sistema de marcações. Tente novamente.",
                        "error"
                    );


                    resetSubmitButton(
                        submitButton,
                        originalButtonText
                    );


                    return;
                }


                /* =============================================
                   PREPARAR MARCAÇÃO
                ============================================= */

                const marcacao = {

                    nome: nome,

                    telefone: telefone,

                    email: email,

                    animal_nome: animalNome,

                    animal_tipo: animalTipo,

                    quantidade: quantidade,

                    idade: idade || null,

                    servico: servico,

                    data_inicio: dataInicio,

                    data_fim: dataFim,

                    mensagem: mensagem || null

                };


                try {

                    /* =========================================
                       ENVIAR PARA O SUPABASE

                       IMPORTANTE:
                       Não usamos .select()

                       O visitante apenas envia a marcação.
                       Não recebe os dados da base de dados.
                    ========================================= */

                    const { error } =
                        await supabaseClient
                            .from("marcacoes")
                            .insert([
                                marcacao
                            ]);


                    /* =========================================
                       VERIFICAR ERRO
                    ========================================= */

                    if (error) {

                        console.error(
                            "Erro Supabase:",
                            error
                        );

                        throw error;

                    }


                    /* =========================================
                       SUCESSO
                    ========================================= */

                    showBookingMessage(
                        "O seu pedido de marcação foi enviado com sucesso! Vou verificar a disponibilidade e entrarei em contacto consigo.",
                        "success"
                    );


                    /* =========================================
                       LIMPAR FORMULÁRIO
                    ========================================= */

                    bookingForm.reset();


                } catch (error) {

                    console.error(
                        "Erro ao enviar marcação:",
                        error
                    );


                    /* =========================================
                       MENSAGEM DE ERRO
                    ========================================= */

                    showBookingMessage(
                        "Não foi possível enviar o pedido. Verifique os dados e tente novamente.",
                        "error"
                    );

                }


                /* =============================================
                   RESTAURAR BOTÃO
                ============================================= */

                resetSubmitButton(
                    submitButton,
                    originalButtonText
                );

            }
        );

    }

});


/* =========================================================
   MENSAGEM DO FORMULÁRIO
========================================================= */

function showBookingMessage(
    message,
    type
) {

    /* =====================================================
       REMOVER MENSAGEM ANTERIOR
    ===================================================== */

    const existingMessage =
        document.querySelector(
            ".booking-message"
        );


    if (existingMessage) {

        existingMessage.remove();

    }


    /* =====================================================
       CRIAR NOVA MENSAGEM
    ===================================================== */

    const messageElement =
        document.createElement("div");


    messageElement.className =
        `booking-message booking-message-${type}`;


    messageElement.textContent =
        message;


    /* =====================================================
       COLOCAR MENSAGEM NO FORMULÁRIO
    ===================================================== */

    const form =
        document.getElementById(
            "bookingForm"
        );


    if (form) {

        form.insertBefore(
            messageElement,
            form.firstChild
        );


        /* ================================================
           SCROLL ATÉ À MENSAGEM
        ================================================ */

        messageElement.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }

}


/* =========================================================
   RESTAURAR BOTÃO
========================================================= */

function resetSubmitButton(
    button,
    originalText
) {

    if (!button) {
        return;
    }


    button.disabled = false;


    button.textContent =
        originalText;

}