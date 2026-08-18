/* =========================================================
   TITA PETCARE — LOGIN DA ÁREA RESERVADA
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");
    const loginButton = document.getElementById("loginButton");
    const loginMessage = document.getElementById("loginMessage");

    if (!loginForm) {
        return;
    }


    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;


        loginButton.disabled = true;
        loginButton.textContent = "A entrar...";

        hideLoginMessage();


        try {

            if (typeof supabaseClient === "undefined") {
                throw new Error(
                    "Supabase não está disponível."
                );
            }


            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });


            if (error) {

                console.error(
                    "Erro de autenticação:",
                    error
                );

                throw error;

            }


            if (!data.session) {

                throw new Error(
                    "Não foi possível iniciar a sessão."
                );

            }


            showLoginMessage(
                "Sessão iniciada. A abrir a área reservada...",
                "success"
            );


            setTimeout(() => {

                window.location.href =
                    "gestao.html";

            }, 800);


        } catch (error) {

            console.error(
                "Erro ao iniciar sessão:",
                error
            );


            showLoginMessage(
                "O e-mail ou a palavra-passe não estão corretos.",
                "error"
            );


            loginButton.disabled = false;
            loginButton.textContent = "Entrar";

        }

    });


    function showLoginMessage(message, type) {

        loginMessage.textContent = message;

        loginMessage.className =
            `login-message ${type}`;

    }


    function hideLoginMessage() {

        loginMessage.textContent = "";

        loginMessage.className =
            "login-message";

    }

});